package com.placementos.institutional.drives;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.placementos.institutional.security.PlacementPrincipal;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.*;

@RestController
@Validated
public class PlacementDriveController {
    private final JdbcTemplate jdbc;
    private final NamedParameterJdbcTemplate namedJdbc;
    private final ObjectMapper mapper;

    public PlacementDriveController(JdbcTemplate jdbc, NamedParameterJdbcTemplate namedJdbc, ObjectMapper mapper) {
        this.jdbc = jdbc;
        this.namedJdbc = namedJdbc;
        this.mapper = mapper;
    }

    // -------------------------------------------------------------------------
    // 1. DRIVES MANAGEMENT & LISTING
    // -------------------------------------------------------------------------

    @GetMapping("/api/institutions/{institutionId}/drives")
    public Envelope<List<DriveSummary>> listDrives(
            @PathVariable UUID institutionId,
            @AuthenticationPrincipal PlacementPrincipal principal) {
        requireInstitutionAccess(institutionId, principal);

        if (principal.isAdmin()) {
            List<DriveSummary> drives = jdbc.query("""
                    SELECT d.id, d.institution_id, d.company_name, d.role_title, d.job_description,
                           d.package_lpa, d.min_cgpa, d.eligible_departments, d.application_deadline,
                           d.drive_date, d.status, d.created_at,
                           COUNT(da.id) AS applicant_count
                    FROM institutional.placement_drives d
                    LEFT JOIN institutional.drive_applications da ON da.drive_id = d.id
                    WHERE d.institution_id = ?
                    GROUP BY d.id
                    ORDER BY d.application_deadline DESC, d.created_at DESC
                    """, (rs, rowNum) -> driveSummary(rs, null, null, null), institutionId);
            return new Envelope<>(drives, 200);
        }

        // Student view: compute eligibility and retrieve application status
        String studentDept = getStudentDepartment(institutionId, principal.userId());
        BigDecimal studentCgpa = getStudentCgpa(principal.userId());

        List<DriveSummary> drives = jdbc.query("""
                SELECT d.id, d.institution_id, d.company_name, d.role_title, d.job_description,
                       d.package_lpa, d.min_cgpa, d.eligible_departments, d.application_deadline,
                       d.drive_date, d.status, d.created_at,
                       COUNT(da_all.id) AS applicant_count,
                       da_my.id AS my_application_id,
                       da_my.status AS my_application_status
                FROM institutional.placement_drives d
                LEFT JOIN institutional.drive_applications da_all ON da_all.drive_id = d.id
                LEFT JOIN institutional.drive_applications da_my ON da_my.drive_id = d.id AND da_my.student_id = ?
                WHERE d.institution_id = ?
                GROUP BY d.id, da_my.id, da_my.status
                ORDER BY d.application_deadline DESC, d.created_at DESC
                """, (rs, rowNum) -> {
            List<String> eligibleDepts = readStrings(rs.getString("eligible_departments"));
            BigDecimal minCgpa = rs.getBigDecimal("min_cgpa");
            boolean deptOk = eligibleDepts.isEmpty() || eligibleDepts.stream()
                    .anyMatch(d -> isDepartmentMatch(studentDept, d));
            boolean cgpaOk = studentCgpa == null || minCgpa == null || studentCgpa.compareTo(minCgpa) >= 0;
            boolean eligible = deptOk && cgpaOk;

            String myAppId = rs.getString("my_application_id");
            String myStatus = rs.getString("my_application_status");

            return driveSummary(rs, eligible, myAppId != null, myStatus);
        }, principal.userId(), institutionId);

        return new Envelope<>(drives, 200);
    }

    @GetMapping("/api/drives/{driveId}")
    public Envelope<DriveDetail> getDrive(
            @PathVariable UUID driveId,
            @AuthenticationPrincipal PlacementPrincipal principal) {
        PlacementDrive drive = findDrive(driveId);
        requireInstitutionAccess(drive.institutionId(), principal);

        int applicantCount = jdbc.queryForObject(
                "SELECT COUNT(*) FROM institutional.drive_applications WHERE drive_id = ?",
                Integer.class, driveId);

        boolean hasApplied = false;
        String myApplicationStatus = null;
        UUID myApplicationId = null;
        boolean eligible = true;

        if (!principal.isAdmin()) {
            List<Map<String, Object>> myApp = jdbc.queryForList(
                    "SELECT id, status FROM institutional.drive_applications WHERE drive_id = ? AND student_id = ?",
                    driveId, principal.userId());
            if (!myApp.isEmpty()) {
                hasApplied = true;
                myApplicationId = UUID.fromString(myApp.getFirst().get("id").toString());
                myApplicationStatus = (String) myApp.getFirst().get("status");
            }
            String studentDept = getStudentDepartment(drive.institutionId(), principal.userId());
            BigDecimal studentCgpa = getStudentCgpa(principal.userId());
            boolean deptOk = drive.eligibleDepartments().isEmpty() || drive.eligibleDepartments().stream()
                    .anyMatch(d -> isDepartmentMatch(studentDept, d));
            boolean cgpaOk = studentCgpa == null || studentCgpa.compareTo(drive.minCgpa()) >= 0;
            eligible = deptOk && cgpaOk;
        }

        return new Envelope<>(new DriveDetail(drive, applicantCount, eligible, hasApplied, myApplicationStatus, myApplicationId), 200);
    }

    @PostMapping("/api/institutions/{institutionId}/drives")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'PLACEMENT_OFFICER', 'DEPT_COORDINATOR')")
    @Transactional
    @ResponseStatus(HttpStatus.CREATED)
    public Envelope<PlacementDrive> createDrive(
            @PathVariable UUID institutionId,
            @Valid @RequestBody CreateDrive request,
            @AuthenticationPrincipal PlacementPrincipal principal) {
        requireCoordinatorOrStaffAccess(institutionId, principal);

        UUID driveId = UUID.randomUUID();
        jdbc.update("""
                INSERT INTO institutional.placement_drives
                    (id, institution_id, company_name, role_title, job_description, package_lpa,
                     min_cgpa, eligible_departments, application_deadline, drive_date, status, created_by)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?::jsonb, ?, ?, 'ACTIVE', ?)
                """, driveId, institutionId, request.companyName().trim(), request.roleTitle().trim(),
                request.jobDescription() != null ? request.jobDescription().trim() : null,
                request.packageLpa(), request.minCgpa(), writeJson(request.eligibleDepartments()),
                request.applicationDeadline(), request.driveDate(), principal.userId());

        writeAudit(principal, "CREATE_PLACEMENT_DRIVE", "placement_drive", driveId.toString(),
                writeJson(Map.of("company", request.companyName().trim(), "role", request.roleTitle().trim())));

        return new Envelope<>(findDrive(driveId), 201);
    }

    @PatchMapping("/api/drives/{driveId}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'PLACEMENT_OFFICER', 'DEPT_COORDINATOR')")
    @Transactional
    public Envelope<PlacementDrive> updateDriveStatus(
            @PathVariable UUID driveId,
            @Valid @RequestBody UpdateStatus request,
            @AuthenticationPrincipal PlacementPrincipal principal) {
        PlacementDrive drive = findDrive(driveId);
        requireCoordinatorOrStaffAccess(drive.institutionId(), principal);

        String newStatus = request.status().toUpperCase(Locale.ROOT).trim();
        if (!Set.of("ACTIVE", "UPCOMING", "CLOSED", "CANCELLED", "COMPLETED").contains(newStatus)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid drive status: " + request.status());
        }

        jdbc.update("UPDATE institutional.placement_drives SET status = ?, updated_at = NOW() WHERE id = ?",
                newStatus, driveId);

        writeAudit(principal, "UPDATE_DRIVE_STATUS", "placement_drive", driveId.toString(),
                writeJson(Map.of("previous", drive.status(), "new", newStatus)));

        return new Envelope<>(findDrive(driveId), 200);
    }

    // -------------------------------------------------------------------------
    // 2. STUDENT APPLICATION WORKFLOW
    // -------------------------------------------------------------------------

    @PostMapping("/api/drives/{driveId}/apply")
    @Transactional
    @ResponseStatus(HttpStatus.CREATED)
    public Envelope<DriveApplication> applyToDrive(
            @PathVariable UUID driveId,
            @Valid @RequestBody ApplyDrive request,
            @AuthenticationPrincipal PlacementPrincipal principal) {
        PlacementDrive drive = findDrive(driveId);

        if (!"ACTIVE".equalsIgnoreCase(drive.status())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This drive is no longer accepting applications (status: " + drive.status() + ")");
        }

        if (OffsetDateTime.now().isAfter(drive.applicationDeadline())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The application deadline for this drive has passed");
        }

        // Verify student is enrolled in this institution and extract department
        String studentDept = getStudentDepartment(drive.institutionId(), principal.userId());
        if (studentDept == null) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not enrolled in an active cohort at this institution");
        }

        // Eligibility: Department Check
        if (!drive.eligibleDepartments().isEmpty() &&
                drive.eligibleDepartments().stream().noneMatch(dept -> isDepartmentMatch(studentDept, dept))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Your department (" + studentDept + ") is not eligible for this drive. Eligible: " + String.join(", ", drive.eligibleDepartments()));
        }

        // Eligibility: CGPA Check
        if (request.cgpa().compareTo(drive.minCgpa()) < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Your CGPA (" + request.cgpa() + ") does not meet the minimum requirement of " + drive.minCgpa());
        }

        // Idempotency: Check if already applied
        Boolean alreadyApplied = jdbc.queryForObject(
                "SELECT EXISTS (SELECT 1 FROM institutional.drive_applications WHERE drive_id = ? AND student_id = ?)",
                Boolean.class, driveId, principal.userId());
        if (Boolean.TRUE.equals(alreadyApplied)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You have already submitted an application for this drive");
        }

        // Fetch student name from public.users
        String studentName = jdbc.queryForObject(
                "SELECT name FROM public.users WHERE id = ?", String.class, principal.userId());
        if (studentName == null) studentName = principal.email();

        UUID appId = UUID.randomUUID();
        jdbc.update("""
                INSERT INTO institutional.drive_applications
                    (id, drive_id, student_id, student_name, student_email, department, cgpa, resume_url, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'APPLIED')
                """, appId, driveId, principal.userId(), studentName, principal.email(),
                studentDept, request.cgpa(), request.resumeUrl());

        writeAudit(principal, "APPLY_TO_DRIVE", "drive_application", appId.toString(),
                writeJson(Map.of("driveId", driveId.toString(), "company", drive.companyName(), "cgpa", request.cgpa())));

        return new Envelope<>(findApplication(appId), 201);
    }

    @GetMapping("/api/drives/{driveId}/applications")
    public Envelope<List<DriveApplication>> listDriveApplications(
            @PathVariable UUID driveId,
            @AuthenticationPrincipal PlacementPrincipal principal) {
        PlacementDrive drive = findDrive(driveId);
        requireCoordinatorOrStaffAccess(drive.institutionId(), principal);

        List<DriveApplication> applications = jdbc.query("""
                SELECT id, drive_id, student_id, student_name, student_email, department,
                       cgpa, resume_url, status, applied_at, updated_at
                FROM institutional.drive_applications
                WHERE drive_id = ?
                ORDER BY applied_at DESC
                """, (rs, rowNum) -> application(rs), driveId);

        // Coordinators can see only applications from their department if restricted
        if (principal.isDeptCoordinator() && principal.department() != null && !principal.department().isBlank()) {
            applications = applications.stream()
                    .filter(app -> isDepartmentMatch(principal.department(), app.department()))
                    .toList();
        }

        return new Envelope<>(applications, 200);
    }

    @PatchMapping("/api/applications/{applicationId}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'PLACEMENT_OFFICER', 'DEPT_COORDINATOR')")
    @Transactional
    public Envelope<DriveApplication> updateApplicationStatus(
            @PathVariable UUID applicationId,
            @Valid @RequestBody UpdateStatus request,
            @AuthenticationPrincipal PlacementPrincipal principal) {
        DriveApplication app = findApplication(applicationId);
        PlacementDrive drive = findDrive(app.driveId());
        requireCoordinatorOrStaffAccess(drive.institutionId(), principal);

        String newStatus = request.status().toUpperCase(Locale.ROOT).trim();
        if (!Set.of("APPLIED", "SHORTLISTED", "INTERVIEW_SCHEDULED", "REJECTED", "OFFERED").contains(newStatus)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid application status: " + request.status());
        }

        jdbc.update("UPDATE institutional.drive_applications SET status = ?, updated_at = NOW() WHERE id = ?",
                newStatus, applicationId);

        writeAudit(principal, "UPDATE_APPLICATION_STATUS", "drive_application", applicationId.toString(),
                writeJson(Map.of("previous", app.status(), "new", newStatus)));

        return new Envelope<>(findApplication(applicationId), 200);
    }

    @GetMapping("/api/drives/my-applications")
    public Envelope<List<StudentApplicationSummary>> getMyApplications(
            @AuthenticationPrincipal PlacementPrincipal principal) {
        List<StudentApplicationSummary> list = jdbc.query("""
                SELECT da.id, da.drive_id, da.student_id, da.status, da.cgpa, da.applied_at,
                       d.company_name, d.role_title, d.package_lpa, d.application_deadline, d.drive_date,
                       d.status AS drive_status
                FROM institutional.drive_applications da
                JOIN institutional.placement_drives d ON d.id = da.drive_id
                WHERE da.student_id = ?
                ORDER BY da.applied_at DESC
                """, (rs, rowNum) -> new StudentApplicationSummary(
                UUID.fromString(rs.getString("id")),
                UUID.fromString(rs.getString("drive_id")),
                rs.getString("company_name"),
                rs.getString("role_title"),
                rs.getBigDecimal("package_lpa"),
                rs.getString("status"),
                rs.getString("drive_status"),
                rs.getBigDecimal("cgpa"),
                rs.getObject("application_deadline", OffsetDateTime.class),
                rs.getObject("drive_date", OffsetDateTime.class),
                rs.getObject("applied_at", OffsetDateTime.class)
        ), principal.userId());

        return new Envelope<>(list, 200);
    }

    // -------------------------------------------------------------------------
    // 3. HELPERS AND ACCESS CHECKS
    // -------------------------------------------------------------------------

    private void requireInstitutionAccess(UUID institutionId, PlacementPrincipal principal) {
        if (!institutionExists(institutionId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Institution not found");
        }
        if (principal.isAuthorizedStaff()) return;
        if (principal.isDeptCoordinator()) {
            List<String> depts = jdbc.query("""
                    SELECT department FROM institutional.institution_coordinators
                    WHERE institution_id = ? AND user_id = ?
                    """, (rs, rowNum) -> rs.getString("department"), institutionId, principal.userId());
            if (!depts.isEmpty()) return;
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not assigned as a coordinator for this institution");
        }
        Boolean member = jdbc.queryForObject("""
                SELECT EXISTS (
                    SELECT 1 FROM institutional.cohort_students cs
                    JOIN institutional.cohorts c ON c.id = cs.cohort_id
                    WHERE c.institution_id = ? AND cs.user_id = ?)
                """, Boolean.class, institutionId, principal.userId());
        if (!Boolean.TRUE.equals(member)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not enrolled at this institution");
        }
    }

    private void requireCoordinatorOrStaffAccess(UUID institutionId, PlacementPrincipal principal) {
        if (!institutionExists(institutionId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Institution not found");
        }
        if (principal.isAuthorizedStaff()) return;
        if (principal.isDeptCoordinator()) {
            List<String> depts = jdbc.query("""
                    SELECT department FROM institutional.institution_coordinators
                    WHERE institution_id = ? AND user_id = ?
                    """, (rs, rowNum) -> rs.getString("department"), institutionId, principal.userId());
            if (!depts.isEmpty()) return;
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not assigned as a coordinator for this institution");
        }
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Administrative access required");
    }

    private boolean institutionExists(UUID id) {
        return Boolean.TRUE.equals(jdbc.queryForObject(
                "SELECT EXISTS (SELECT 1 FROM institutional.institutions WHERE id = ?)", Boolean.class, id));
    }

    private PlacementDrive findDrive(UUID driveId) {
        List<PlacementDrive> list = jdbc.query("""
                SELECT id, institution_id, company_name, role_title, job_description, package_lpa,
                       min_cgpa, eligible_departments, application_deadline, drive_date, status, created_at, updated_at
                FROM institutional.placement_drives WHERE id = ?
                """, (rs, rowNum) -> drive(rs), driveId);
        if (list.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Placement drive not found");
        }
        return list.getFirst();
    }

    private DriveApplication findApplication(UUID appId) {
        List<DriveApplication> list = jdbc.query("""
                SELECT id, drive_id, student_id, student_name, student_email, department,
                       cgpa, resume_url, status, applied_at, updated_at
                FROM institutional.drive_applications WHERE id = ?
                """, (rs, rowNum) -> application(rs), appId);
        if (list.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found");
        }
        return list.getFirst();
    }

    private String getStudentDepartment(UUID institutionId, String userId) {
        List<String> depts = jdbc.query("""
                SELECT c.department FROM institutional.cohort_students cs
                JOIN institutional.cohorts c ON c.id = cs.cohort_id
                WHERE c.institution_id = ? AND cs.user_id = ?
                ORDER BY c.batch_year DESC LIMIT 1
                """, (rs, rowNum) -> rs.getString("department"), institutionId, userId);
        return depts.isEmpty() ? null : depts.getFirst();
    }

    private BigDecimal getStudentCgpa(String userId) {
        // Look up from profiles if available, or null
        try {
            List<String> payloads = jdbc.query(
                    "SELECT payload FROM public.profiles WHERE user_id = ?",
                    (rs, rowNum) -> rs.getString("payload"), userId);
            if (!payloads.isEmpty() && payloads.getFirst() != null) {
                var node = mapper.readTree(payloads.getFirst());
                if (node.hasNonNull("cgpa")) {
                    return new BigDecimal(node.get("cgpa").asText());
                }
            }
        } catch (Exception ignored) {}
        return null;
    }

    private void writeAudit(PlacementPrincipal principal, String action, String resourceType, String resourceId, String details) {
        jdbc.update("""
                INSERT INTO institutional.audit_events
                    (id, actor_user_id, action, resource_type, resource_id, details)
                VALUES (?, ?, ?, ?, ?, ?::jsonb)
                """, UUID.randomUUID(), principal.userId(), action, resourceType, resourceId, details);
    }

    private static boolean isDepartmentMatch(String dept1, String dept2) {
        if (dept1 == null || dept2 == null) return false;
        if ("ALL".equalsIgnoreCase(dept1.trim()) || "ALL".equalsIgnoreCase(dept2.trim())) return true;
        return normalizeDept(dept1).equalsIgnoreCase(normalizeDept(dept2));
    }

    private static String normalizeDept(String dept) {
        String s = dept.toLowerCase(Locale.ROOT).trim();
        s = s.replace("&", "and").replaceAll("[^a-z0-9]", "");
        if (s.equals("cse") || s.equals("computerscience") || s.equals("computerscienceandengineering")) return "cse";
        if (s.equals("ece") || s.equals("electronicsandcommunication") || s.equals("electronicsandcommunicationengineering")) return "ece";
        if (s.equals("it") || s.equals("informationtechnology")) return "it";
        if (s.equals("eee") || s.equals("electricalandelectronics") || s.equals("electricalandelectronicsengineering")) return "eee";
        if (s.equals("mech") || s.equals("mechanical") || s.equals("mechanicalengineering")) return "mech";
        return s;
    }

    private String writeJson(Object value) {
        try { return mapper.writeValueAsString(value); }
        catch (Exception e) { throw new IllegalArgumentException("Invalid payload", e); }
    }

    private List<String> readStrings(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            return mapper.readValue(json, mapper.getTypeFactory().constructCollectionType(List.class, String.class));
        } catch (Exception e) {
            return List.of();
        }
    }

    private PlacementDrive drive(ResultSet rs) throws SQLException {
        return new PlacementDrive(
                UUID.fromString(rs.getString("id")),
                UUID.fromString(rs.getString("institution_id")),
                rs.getString("company_name"),
                rs.getString("role_title"),
                rs.getString("job_description"),
                rs.getBigDecimal("package_lpa"),
                rs.getBigDecimal("min_cgpa"),
                readStrings(rs.getString("eligible_departments")),
                rs.getObject("application_deadline", OffsetDateTime.class),
                rs.getObject("drive_date", OffsetDateTime.class),
                rs.getString("status"),
                rs.getObject("created_at", OffsetDateTime.class),
                rs.getObject("updated_at", OffsetDateTime.class)
        );
    }

    private DriveSummary driveSummary(ResultSet rs, Boolean eligible, Boolean hasApplied, String myStatus) throws SQLException {
        return new DriveSummary(
                UUID.fromString(rs.getString("id")),
                UUID.fromString(rs.getString("institution_id")),
                rs.getString("company_name"),
                rs.getString("role_title"),
                rs.getString("job_description"),
                rs.getBigDecimal("package_lpa"),
                rs.getBigDecimal("min_cgpa"),
                readStrings(rs.getString("eligible_departments")),
                rs.getObject("application_deadline", OffsetDateTime.class),
                rs.getObject("drive_date", OffsetDateTime.class),
                rs.getString("status"),
                rs.getInt("applicant_count"),
                eligible,
                hasApplied,
                myStatus,
                rs.getObject("created_at", OffsetDateTime.class)
        );
    }

    private DriveApplication application(ResultSet rs) throws SQLException {
        return new DriveApplication(
                UUID.fromString(rs.getString("id")),
                UUID.fromString(rs.getString("drive_id")),
                rs.getString("student_id"),
                rs.getString("student_name"),
                rs.getString("student_email"),
                rs.getString("department"),
                rs.getBigDecimal("cgpa"),
                rs.getString("resume_url"),
                rs.getString("status"),
                rs.getObject("applied_at", OffsetDateTime.class),
                rs.getObject("updated_at", OffsetDateTime.class)
        );
    }

    // -------------------------------------------------------------------------
    // 4. RECORDS & DTOS
    // -------------------------------------------------------------------------

    public record Envelope<T>(T data, int status) {}

    public record PlacementDrive(
            UUID id, UUID institutionId, String companyName, String roleTitle, String jobDescription,
            BigDecimal packageLpa, BigDecimal minCgpa, List<String> eligibleDepartments,
            OffsetDateTime applicationDeadline, OffsetDateTime driveDate, String status,
            OffsetDateTime createdAt, OffsetDateTime updatedAt) {}

    public record DriveSummary(
            UUID id, UUID institutionId, String companyName, String roleTitle, String jobDescription,
            BigDecimal packageLpa, BigDecimal minCgpa, List<String> eligibleDepartments,
            OffsetDateTime applicationDeadline, OffsetDateTime driveDate, String status,
            int applicantCount, Boolean eligible, Boolean hasApplied, String myApplicationStatus,
            OffsetDateTime createdAt) {}

    public record DriveDetail(
            PlacementDrive drive, int applicantCount, boolean eligible, boolean hasApplied,
            String myApplicationStatus, UUID myApplicationId) {}

    public record DriveApplication(
            UUID id, UUID driveId, String studentId, String studentName, String studentEmail,
            String department, BigDecimal cgpa, String resumeUrl, String status,
            OffsetDateTime appliedAt, OffsetDateTime updatedAt) {}

    public record StudentApplicationSummary(
            UUID id, UUID driveId, String companyName, String roleTitle, BigDecimal packageLpa,
            String status, String driveStatus, BigDecimal cgpa, OffsetDateTime applicationDeadline,
            OffsetDateTime driveDate, OffsetDateTime appliedAt) {}

    public record CreateDrive(
            @NotBlank @Size(max = 150) String companyName,
            @NotBlank @Size(max = 150) String roleTitle,
            @Size(max = 5000) String jobDescription,
            @NotNull @DecimalMin("0.0") @DecimalMax("999.99") BigDecimal packageLpa,
            @NotNull @DecimalMin("0.0") @DecimalMax("10.0") BigDecimal minCgpa,
            @NotNull @Size(max = 50) List<@NotBlank @Size(max = 100) String> eligibleDepartments,
            @NotNull OffsetDateTime applicationDeadline,
            OffsetDateTime driveDate) {}

    public record ApplyDrive(
            @NotNull @DecimalMin("0.0") @DecimalMax("10.0") BigDecimal cgpa,
            @Size(max = 500) String resumeUrl) {}

    public record UpdateStatus(@NotBlank @Size(max = 30) String status) {}
}
