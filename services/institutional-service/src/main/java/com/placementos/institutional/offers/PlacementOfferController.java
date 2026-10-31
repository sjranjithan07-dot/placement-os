package com.placementos.institutional.offers;

import com.placementos.institutional.security.PlacementPrincipal;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.*;

@RestController
@Validated
public class PlacementOfferController {
    private final JdbcTemplate jdbc;

    public PlacementOfferController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // -------------------------------------------------------------------------
    // 1. PLACEMENT OFFERS MANAGEMENT
    // -------------------------------------------------------------------------

    @PostMapping("/api/institutions/{institutionId}/offers")
    @Transactional
    @ResponseStatus(HttpStatus.CREATED)
    public Envelope<PlacementOffer> createOffer(
            @PathVariable UUID institutionId,
            @Valid @RequestBody CreateOfferRequest request,
            @AuthenticationPrincipal PlacementPrincipal principal) {
        requireInstitutionAccess(institutionId, principal);

        // Security: Normal students can only submit offers for their own account
        String targetStudentId;
        String targetStudentName;
        String targetStudentEmail;
        String targetDepartment;

        if (principal.isAdmin()) {
            targetStudentId = request.studentId() != null ? request.studentId() : principal.userId();
            Map<String, Object> studentInfo = findStudentInfo(targetStudentId);
            targetStudentName = (String) studentInfo.get("name");
            targetStudentEmail = (String) studentInfo.get("email");
            targetDepartment = request.department() != null ? request.department() : (String) studentInfo.get("department");
        } else {
            targetStudentId = principal.userId();
            Map<String, Object> studentInfo = findStudentInfo(targetStudentId);
            targetStudentName = (String) studentInfo.get("name");
            targetStudentEmail = (String) studentInfo.get("email");
            targetDepartment = (String) studentInfo.get("department");
        }

        UUID offerId = UUID.randomUUID();
        // Admins automatically verify upon creation; student submissions start as PENDING
        String initialStatus = principal.isAdmin() ? "VERIFIED" : "PENDING";
        String verifiedBy = principal.isAdmin() ? principal.userId() : null;
        OffsetDateTime verifiedAt = principal.isAdmin() ? OffsetDateTime.now() : null;

        jdbc.update("""
                INSERT INTO institutional.placement_offers
                    (id, institution_id, drive_id, student_id, student_name, student_email,
                     department, company_name, role_title, ctc_lpa, offer_type,
                     verification_status, verified_by, verified_at, joining_date, offer_letter_url)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, offerId, institutionId, request.driveId(), targetStudentId, targetStudentName,
                targetStudentEmail, targetDepartment, request.companyName().trim(), request.roleTitle().trim(),
                request.ctcLpa(), request.offerType() != null ? request.offerType().trim() : "ON_CAMPUS",
                initialStatus, verifiedBy, verifiedAt, request.joiningDate(), request.offerLetterUrl());

        writeAudit(principal, "RECORD_PLACEMENT_OFFER", "placement_offer", offerId.toString(),
                request.companyName() + " (" + request.ctcLpa() + " LPA)");

        return new Envelope<>(findOffer(offerId), 201);
    }

    @GetMapping("/api/institutions/{institutionId}/offers")
    public Envelope<List<PlacementOffer>> listOffers(
            @PathVariable UUID institutionId,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search,
            @AuthenticationPrincipal PlacementPrincipal principal) {
        requireInstitutionAccess(institutionId, principal);

        StringBuilder sql = new StringBuilder("""
                SELECT id, institution_id, drive_id, student_id, student_name, student_email,
                       department, company_name, role_title, ctc_lpa, offer_type,
                       verification_status, verified_by, verified_at, verification_notes,
                       joining_date, offer_letter_url, created_at, updated_at
                FROM institutional.placement_offers
                WHERE institution_id = ?
                """);
        List<Object> params = new ArrayList<>();
        params.add(institutionId);

        // Non-admin students only see their own offers
        if (!principal.isAdmin()) {
            sql.append(" AND student_id = ? ");
            params.add(principal.userId());
        } else if ("DEPT_COORDINATOR".equalsIgnoreCase(principal.role()) && principal.department() != null) {
            sql.append(" AND LOWER(department) = LOWER(?) ");
            params.add(principal.department());
        }

        if (department != null && !department.isBlank()) {
            sql.append(" AND LOWER(department) = LOWER(?) ");
            params.add(department.trim());
        }

        if (status != null && !status.isBlank()) {
            sql.append(" AND UPPER(verification_status) = UPPER(?) ");
            params.add(status.trim());
        }

        if (search != null && !search.isBlank()) {
            sql.append(" AND (LOWER(student_name) LIKE LOWER(?) OR LOWER(company_name) LIKE LOWER(?) OR LOWER(role_title) LIKE LOWER(?)) ");
            String query = "%" + search.trim() + "%";
            params.add(query);
            params.add(query);
            params.add(query);
        }

        sql.append(" ORDER BY created_at DESC ");

        List<PlacementOffer> offers = jdbc.query(sql.toString(), (rs, rowNum) -> mapOffer(rs), params.toArray());
        return new Envelope<>(offers, 200);
    }

    @PatchMapping("/api/offers/{offerId}/verify")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'PLACEMENT_OFFICER', 'DEPT_COORDINATOR')")
    @Transactional
    public Envelope<PlacementOffer> verifyOffer(
            @PathVariable UUID offerId,
            @Valid @RequestBody VerifyOfferRequest request,
            @AuthenticationPrincipal PlacementPrincipal principal) {
        PlacementOffer offer = findOffer(offerId);
        requireCoordinatorOrStaffAccess(offer.institutionId(), principal, offer.department());

        String newStatus = request.status().toUpperCase(Locale.ROOT).trim();
        if (!Set.of("VERIFIED", "REJECTED", "FLAGGED", "PENDING").contains(newStatus)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid verification status: " + request.status());
        }

        jdbc.update("""
                UPDATE institutional.placement_offers
                SET verification_status = ?,
                    verified_by = ?,
                    verified_at = NOW(),
                    verification_notes = ?,
                    updated_at = NOW()
                WHERE id = ?
                """, newStatus, principal.userId(), request.notes(), offerId);

        writeAudit(principal, "VERIFY_PLACEMENT_OFFER", "placement_offer", offerId.toString(),
                newStatus + " - " + (request.notes() != null ? request.notes() : ""));

        return new Envelope<>(findOffer(offerId), 200);
    }

    // -------------------------------------------------------------------------
    // 2. OFFICIAL NIRF / AICTE STATISTICAL AUDIT REPORTING
    // -------------------------------------------------------------------------

    @GetMapping("/api/institutions/{institutionId}/reports/nirf")
    public Envelope<NirfReportSummary> getNirfReport(
            @PathVariable UUID institutionId,
            @RequestParam(required = false, defaultValue = "2025") Integer batchYear,
            @AuthenticationPrincipal PlacementPrincipal principal) {
        requireInstitutionAccess(institutionId, principal);

        // 1. Total student intake for the batch year across all cohorts
        Integer totalGraduating = jdbc.queryForObject("""
                SELECT COUNT(DISTINCT cs.user_id)
                FROM institutional.cohorts c
                JOIN institutional.cohort_students cs ON cs.cohort_id = c.id
                WHERE c.institution_id = ? AND c.batch_year = ?
                """, Integer.class, institutionId, batchYear);

        // 2. Unique placed students with VERIFIED offers
        Integer totalPlaced = jdbc.queryForObject("""
                SELECT COUNT(DISTINCT student_id)
                FROM institutional.placement_offers
                WHERE institution_id = ? AND verification_status = 'VERIFIED'
                """, Integer.class, institutionId);
        if (totalPlaced == null) totalPlaced = 0;

        // If batch-specific cohorts are not yet tagged, dynamically check total enrolled cohort capacity
        if (totalGraduating == null || totalGraduating == 0) {
            Integer allCohortsCount = jdbc.queryForObject("""
                    SELECT COUNT(DISTINCT cs.user_id)
                    FROM institutional.cohorts c
                    JOIN institutional.cohort_students cs ON cs.cohort_id = c.id
                    WHERE c.institution_id = ?
                    """, Integer.class, institutionId);
            totalGraduating = (allCohortsCount != null && allCohortsCount > 0) ? allCohortsCount : totalPlaced;
        }

        if (totalGraduating < totalPlaced) {
            totalGraduating = totalPlaced;
        }

        // 3. CTC Salary statistics (Median, Average, Highest)
        BigDecimal highestLpa = jdbc.queryForObject("""
                SELECT COALESCE(MAX(ctc_lpa), 0.00)
                FROM institutional.placement_offers
                WHERE institution_id = ? AND verification_status = 'VERIFIED'
                """, BigDecimal.class, institutionId);

        BigDecimal averageLpa = jdbc.queryForObject("""
                SELECT COALESCE(AVG(ctc_lpa), 0.00)
                FROM institutional.placement_offers
                WHERE institution_id = ? AND verification_status = 'VERIFIED'
                """, BigDecimal.class, institutionId);

        // Median calculation via percentile_cont
        BigDecimal medianLpa = jdbc.queryForObject("""
                SELECT COALESCE(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY ctc_lpa), 0.00)::numeric(6,2)
                FROM institutional.placement_offers
                WHERE institution_id = ? AND verification_status = 'VERIFIED'
                """, BigDecimal.class, institutionId);

        BigDecimal placementPercentage = totalGraduating > 0
                ? BigDecimal.valueOf((double) totalPlaced / totalGraduating * 100).setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        // 4. Department-wise breakdown with real departmental intake
        List<NirfDepartmentMetric> deptMetrics = jdbc.query("""
                SELECT
                    o.department,
                    COUNT(DISTINCT o.student_id) AS placed_count,
                    COALESCE(AVG(o.ctc_lpa), 0.00) AS avg_lpa,
                    COALESCE(MAX(o.ctc_lpa), 0.00) AS max_lpa
                FROM institutional.placement_offers o
                WHERE o.institution_id = ? AND o.verification_status = 'VERIFIED'
                GROUP BY o.department
                ORDER BY placed_count DESC
                """, (rs, rowNum) -> {
            String dept = rs.getString("department");
            int placed = rs.getInt("placed_count");
            BigDecimal avg = rs.getBigDecimal("avg_lpa").setScale(2, RoundingMode.HALF_UP);
            BigDecimal max = rs.getBigDecimal("max_lpa").setScale(2, RoundingMode.HALF_UP);

            // Dynamically query actual cohort intake for this department
            Integer deptIntake = jdbc.queryForObject("""
                    SELECT COUNT(DISTINCT cs.user_id)
                    FROM institutional.cohorts c
                    JOIN institutional.cohort_students cs ON cs.cohort_id = c.id
                    WHERE c.institution_id = ? AND LOWER(c.department) = LOWER(?)
                    """, Integer.class, institutionId, dept);
            int estIntake = (deptIntake != null && deptIntake > 0) ? Math.max(deptIntake, placed) : placed;
            double rate = estIntake > 0 ? (double) placed / estIntake * 100 : 0.0;
            return new NirfDepartmentMetric(dept, estIntake, placed, Math.round(rate * 10.0) / 10.0, avg, max);
        }, institutionId);

        // 5. Top Recruiters breakdown
        List<NirfRecruiterMetric> topRecruiters = jdbc.query("""
                SELECT
                    company_name,
                    COUNT(*) AS offers_count,
                    AVG(ctc_lpa) AS avg_ctc
                FROM institutional.placement_offers
                WHERE institution_id = ? AND verification_status = 'VERIFIED'
                GROUP BY company_name
                ORDER BY offers_count DESC, avg_ctc DESC
                LIMIT 10
                """, (rs, rowNum) -> new NirfRecruiterMetric(
                rs.getString("company_name"),
                rs.getInt("offers_count"),
                rs.getBigDecimal("avg_ctc").setScale(2, RoundingMode.HALF_UP)
        ), institutionId);

        NirfReportSummary summary = new NirfReportSummary(
                institutionId,
                batchYear,
                totalGraduating,
                totalPlaced,
                placementPercentage,
                medianLpa != null ? medianLpa : BigDecimal.ZERO,
                averageLpa != null ? averageLpa.setScale(2, RoundingMode.HALF_UP) : BigDecimal.ZERO,
                highestLpa != null ? highestLpa : BigDecimal.ZERO,
                deptMetrics,
                topRecruiters,
                OffsetDateTime.now()
        );

        return new Envelope<>(summary, 200);
    }

    @GetMapping("/api/institutions/{institutionId}/reports/nirf/export-csv")
    public ResponseEntity<byte[]> exportNirfCsv(
            @PathVariable UUID institutionId,
            @RequestParam(required = false, defaultValue = "2025") Integer batchYear,
            @AuthenticationPrincipal PlacementPrincipal principal) {
        requireInstitutionAccess(institutionId, principal);

        NirfReportSummary report = getNirfReport(institutionId, batchYear, principal).data();

        StringBuilder csv = new StringBuilder();
        csv.append("NIRF / AICTE DATA CAPTURING SYSTEM - PLACEMENT AUDIT EXPORT\n");
        csv.append("Academic Year,").append(batchYear).append("\n");
        csv.append("Generated On,").append(OffsetDateTime.now()).append("\n");
        csv.append("Total Graduating Cohort,").append(report.totalGraduatingStudents()).append("\n");
        csv.append("Total Verified Placed Students,").append(report.totalPlacedStudents()).append("\n");
        csv.append("Official Placement Percentage,").append(report.placementPercentage()).append("%\n");
        csv.append("Median Salary (INR LPA),").append(report.medianSalaryLpa()).append("\n");
        csv.append("Average Salary (INR LPA),").append(report.averageSalaryLpa()).append("\n");
        csv.append("Highest Package (INR LPA),").append(report.highestSalaryLpa()).append("\n\n");

        csv.append("DEPARTMENT PERFORMANCE BREAKDOWN\n");
        csv.append("Department,Estimated Intake,Verified Placed,Placement Rate (%),Average Package (LPA),Max Package (LPA)\n");
        for (NirfDepartmentMetric d : report.departmentMetrics()) {
            csv.append(escape(d.department())).append(",")
                    .append(d.intake()).append(",")
                    .append(d.placed()).append(",")
                    .append(d.placementRate()).append("%,")
                    .append(d.averageLpa()).append(",")
                    .append(d.maxLpa()).append("\n");
        }

        csv.append("\nTOP RECRUITERS\n");
        csv.append("Recruiter Name,Offers Extended,Average CTC (LPA)\n");
        for (NirfRecruiterMetric r : report.topRecruiters()) {
            csv.append(escape(r.companyName())).append(",")
                    .append(r.offersCount()).append(",")
                    .append(r.averageCtc()).append("\n");
        }

        byte[] bytes = csv.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv; charset=UTF-8"));
        headers.setContentDispositionFormData("attachment", "nirf_placement_report_" + batchYear + ".csv");

        return new ResponseEntity<>(bytes, headers, HttpStatus.OK);
    }

    // -------------------------------------------------------------------------
    // HELPERS & AUTHORIZATION
    // -------------------------------------------------------------------------

    private PlacementOffer findOffer(UUID offerId) {
        List<PlacementOffer> offers = jdbc.query("""
                SELECT id, institution_id, drive_id, student_id, student_name, student_email,
                       department, company_name, role_title, ctc_lpa, offer_type,
                       verification_status, verified_by, verified_at, verification_notes,
                       joining_date, offer_letter_url, created_at, updated_at
                FROM institutional.placement_offers
                WHERE id = ?
                """, (rs, rowNum) -> mapOffer(rs), offerId);
        if (offers.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Placement offer not found: " + offerId);
        }
        return offers.getFirst();
    }

    private PlacementOffer mapOffer(ResultSet rs) throws SQLException {
        java.sql.Date jDate = rs.getDate("joining_date");
        return new PlacementOffer(
                (UUID) rs.getObject("id"),
                (UUID) rs.getObject("institution_id"),
                (UUID) rs.getObject("drive_id"),
                rs.getString("student_id"),
                rs.getString("student_name"),
                rs.getString("student_email"),
                rs.getString("department"),
                rs.getString("company_name"),
                rs.getString("role_title"),
                rs.getBigDecimal("ctc_lpa"),
                rs.getString("offer_type"),
                rs.getString("verification_status"),
                rs.getString("verified_by"),
                rs.getObject("verified_at", OffsetDateTime.class),
                rs.getString("verification_notes"),
                jDate != null ? jDate.toLocalDate() : null,
                rs.getString("offer_letter_url"),
                rs.getObject("created_at", OffsetDateTime.class),
                rs.getObject("updated_at", OffsetDateTime.class)
        );
    }

    private Map<String, Object> findStudentInfo(String studentId) {
        List<Map<String, Object>> rows = jdbc.queryForList("""
                SELECT u.name, u.email,
                       COALESCE(p.payload::jsonb->>'department', 'Computer Science and Engineering') AS department
                FROM public.users u
                LEFT JOIN public.profiles p ON p.user_id = u.id
                WHERE u.id = ?
                """, studentId);
        if (!rows.isEmpty()) {
            return rows.getFirst();
        }
        // Fallback: Check if user exists in public.users without a completed profile
        List<Map<String, Object>> userOnly = jdbc.queryForList(
                "SELECT name, email, 'Computer Science and Engineering' AS department FROM public.users WHERE id = ?", studentId);
        if (!userOnly.isEmpty()) {
            return userOnly.getFirst();
        }
        return Map.of("name", "Student (" + studentId + ")", "email", studentId + "@student.edu", "department", "Computer Science and Engineering");
    }

    private boolean institutionExists(UUID id) {
        return Boolean.TRUE.equals(jdbc.queryForObject(
                "SELECT EXISTS (SELECT 1 FROM institutional.institutions WHERE id = ?)", Boolean.class, id));
    }

    private void requireInstitutionAccess(UUID institutionId, PlacementPrincipal principal) {
        if (principal == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthenticated");
        if (!institutionExists(institutionId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Institution not found");
        }
        if (principal.isAdmin()) return;
        Boolean member = jdbc.queryForObject("""
                SELECT EXISTS (
                    SELECT 1 FROM institutional.cohort_students cs
                    JOIN institutional.cohorts c ON c.id = cs.cohort_id
                    WHERE c.institution_id = ? AND cs.user_id = ?
                )
                """, Boolean.class, institutionId, principal.userId());
        if (!Boolean.TRUE.equals(member)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not enrolled at this institution");
        }
    }

    private void requireCoordinatorOrStaffAccess(UUID institutionId, PlacementPrincipal principal, String department) {
        requireInstitutionAccess(institutionId, principal);
        if (principal.isAuthorizedStaff()) return;
        if (principal.isDeptCoordinator()) {
            List<String> depts = jdbc.query("""
                    SELECT department FROM institutional.institution_coordinators
                    WHERE institution_id = ? AND user_id = ?
                    """, (rs, rowNum) -> rs.getString("department"), institutionId, principal.userId());
            if (!depts.isEmpty()) {
                if (department == null || depts.stream().anyMatch(d -> isDepartmentMatch(d, department))) {
                    return;
                }
            }
        }
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access restricted to department coordinators or placement staff");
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

    private void writeAudit(PlacementPrincipal principal, String action, String resourceType, String resourceId, String details) {
        try {
            jdbc.update("""
                    INSERT INTO institutional.audit_events
                        (id, actor_user_id, action, resource_type, resource_id, details)
                    VALUES (?, ?, ?, ?, ?, ?::jsonb)
                    """, UUID.randomUUID(), principal.userId(), action, resourceType, resourceId, "{\"info\": \"" + escape(details) + "\"}");
        } catch (Exception ignored) {}
    }

    private String escape(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }

    // -------------------------------------------------------------------------
    // RECORDS & DTOS
    // -------------------------------------------------------------------------

    public record PlacementOffer(
            UUID id,
            UUID institutionId,
            UUID driveId,
            String studentId,
            String studentName,
            String studentEmail,
            String department,
            String companyName,
            String roleTitle,
            BigDecimal ctcLpa,
            String offerType,
            String verificationStatus,
            String verifiedBy,
            OffsetDateTime verifiedAt,
            String verificationNotes,
            LocalDate joiningDate,
            String offerLetterUrl,
            OffsetDateTime createdAt,
            OffsetDateTime updatedAt
    ) {}

    public record CreateOfferRequest(
            UUID driveId,
            String studentId,
            String department,
            @NotBlank @Size(max = 150) String companyName,
            @NotBlank @Size(max = 150) String roleTitle,
            @NotNull @DecimalMin("0.50") @DecimalMax("150.00") BigDecimal ctcLpa,
            @Size(max = 50) String offerType,
            LocalDate joiningDate,
            String offerLetterUrl
    ) {}

    public record VerifyOfferRequest(
            @NotBlank String status,
            String notes
    ) {}

    public record NirfDepartmentMetric(
            String department,
            int intake,
            int placed,
            double placementRate,
            BigDecimal averageLpa,
            BigDecimal maxLpa
    ) {}

    public record NirfRecruiterMetric(
            String companyName,
            int offersCount,
            BigDecimal averageCtc
    ) {}

    public record NirfReportSummary(
            UUID institutionId,
            int batchYear,
            int totalGraduatingStudents,
            int totalPlacedStudents,
            BigDecimal placementPercentage,
            BigDecimal medianSalaryLpa,
            BigDecimal averageSalaryLpa,
            BigDecimal highestSalaryLpa,
            List<NirfDepartmentMetric> departmentMetrics,
            List<NirfRecruiterMetric> topRecruiters,
            OffsetDateTime generatedAt
    ) {}

    public record Envelope<T>(T data, int status) {}
}
