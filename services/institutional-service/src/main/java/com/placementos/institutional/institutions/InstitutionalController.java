package com.placementos.institutional.institutions;

import com.placementos.institutional.security.PlacementPrincipal;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@RestController
@Validated
public class InstitutionalController {
    private final JdbcTemplate jdbc;
    private final NamedParameterJdbcTemplate namedJdbc;

    public InstitutionalController(JdbcTemplate jdbc, NamedParameterJdbcTemplate namedJdbc) {
        this.jdbc = jdbc;
        this.namedJdbc = namedJdbc;
    }

    @GetMapping("/api/institutions")
    public Envelope<List<Institution>> listInstitutions(
            @AuthenticationPrincipal PlacementPrincipal principal) {
        boolean includeContact = principal != null && principal.isAuthorizedStaff();
        List<Institution> institutions = jdbc.query(
                "SELECT id, name, aishe_code, branches, contact_email, created_at " +
                        "FROM institutional.institutions ORDER BY name",
                (rs, rowNum) -> institution(rs, includeContact));
        return new Envelope<>(institutions, 200);
    }

    @PostMapping("/api/institutions")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'PLACEMENT_OFFICER')")
    @Transactional
    @ResponseStatus(HttpStatus.CREATED)
    public Envelope<Institution> createInstitution(@Valid @RequestBody CreateInstitution request,
                                                    @AuthenticationPrincipal PlacementPrincipal principal) {
        UUID id = UUID.randomUUID();
        String aisheCode = request.aisheCode() == null || request.aisheCode().isBlank()
                ? null : request.aisheCode().trim();
        jdbc.update("""
                        INSERT INTO institutional.institutions (id, name, aishe_code, branches, contact_email)
                        VALUES (?, ?, ?, ?::jsonb, ?)
                        """, id, request.name().trim(), aisheCode,
                Json.write(request.branches()), request.contactEmail() == null ? null : request.contactEmail().trim());
        writeAudit(principal, "CREATE_INSTITUTION", "institution", id.toString(),
                Json.write(java.util.Map.of("name", request.name().trim())));
        return new Envelope<>(findInstitution(id), 201);
    }

    @PostMapping("/api/institutions/{institutionId}/coordinators")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'PLACEMENT_OFFICER')")
    @Transactional
    @ResponseStatus(HttpStatus.CREATED)
    public Envelope<CoordinatorAssignment> assignCoordinator(
            @PathVariable UUID institutionId,
            @Valid @RequestBody AssignCoordinator request,
            @AuthenticationPrincipal PlacementPrincipal principal) {
        if (!institutionExists(institutionId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Institution not found");
        }
        List<String> departments = jdbc.query(
                "SELECT department FROM admin_roles WHERE user_id = ? AND role = 'DEPT_COORDINATOR' ORDER BY created_at DESC LIMIT 1",
                (rs, rowNum) -> rs.getString("department"), request.userId().trim());
        if (departments.isEmpty() || departments.getFirst() == null || departments.getFirst().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "User must have an assigned department coordinator role before institution assignment");
        }
        String department = departments.getFirst().trim();
        jdbc.update("""
                        INSERT INTO institutional.institution_coordinators
                            (institution_id, user_id, department, assigned_by)
                        VALUES (?, ?, ?, ?)
                        ON CONFLICT (institution_id, user_id)
                        DO UPDATE SET department = EXCLUDED.department, assigned_by = EXCLUDED.assigned_by,
                                      assigned_at = NOW()
                        """, institutionId, request.userId().trim(), department, principal.userId());
        writeAudit(principal, "ASSIGN_INSTITUTION_COORDINATOR", "institution", institutionId.toString(),
                Json.write(java.util.Map.of("userId", request.userId().trim(), "department", department)));
        return new Envelope<>(new CoordinatorAssignment(institutionId, request.userId().trim(), department), 201);
    }

    @GetMapping("/api/institutions/{institutionId}/coordinators")
    public Envelope<List<CoordinatorDetail>> listCoordinators(
            @PathVariable UUID institutionId,
            @AuthenticationPrincipal PlacementPrincipal principal) {
        if (!institutionExists(institutionId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Institution not found");
        }
        if (!principal.isAdmin()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }
        List<CoordinatorDetail> list = jdbc.query("""
                SELECT ic.institution_id, ic.user_id, u.name AS user_name, u.email AS user_email,
                       ic.department, ic.assigned_by, ic.assigned_at
                FROM institutional.institution_coordinators ic
                JOIN public.users u ON u.id = ic.user_id
                WHERE ic.institution_id = ?
                ORDER BY ic.department, u.name
                """, (rs, rowNum) -> new CoordinatorDetail(
                        UUID.fromString(rs.getString("institution_id")),
                        rs.getString("user_id"),
                        rs.getString("user_name"),
                        rs.getString("user_email"),
                        rs.getString("department"),
                        rs.getString("assigned_by"),
                        rs.getObject("assigned_at", OffsetDateTime.class)
                ), institutionId);
        return new Envelope<>(list, 200);
    }

    @DeleteMapping("/api/institutions/{institutionId}/coordinators/{userId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'PLACEMENT_OFFICER')")
    @Transactional
    public Envelope<Void> unassignCoordinator(
            @PathVariable UUID institutionId,
            @PathVariable String userId,
            @AuthenticationPrincipal PlacementPrincipal principal) {
        if (!institutionExists(institutionId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Institution not found");
        }
        int removed = jdbc.update("""
                DELETE FROM institutional.institution_coordinators
                WHERE institution_id = ? AND user_id = ?
                """, institutionId, userId.trim());
        if (removed > 0) {
            writeAudit(principal, "UNASSIGN_INSTITUTION_COORDINATOR", "institution", institutionId.toString(),
                    Json.write(java.util.Map.of("userId", userId.trim())));
        }
        return new Envelope<>(null, 200);
    }

    @GetMapping("/api/institutions/{institutionId}/eligible-coordinators")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'PLACEMENT_OFFICER')")
    public Envelope<List<EligibleCoordinator>> listEligibleCoordinators(
            @PathVariable UUID institutionId,
            @AuthenticationPrincipal PlacementPrincipal principal) {
        if (!institutionExists(institutionId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Institution not found");
        }
        List<EligibleCoordinator> list = jdbc.query("""
                SELECT ar.user_id, ar.user_email, u.name AS user_name, ar.department
                FROM public.admin_roles ar
                JOIN public.users u ON u.id = ar.user_id
                WHERE ar.role = 'DEPT_COORDINATOR'
                  AND ar.user_id NOT IN (
                      SELECT user_id FROM institutional.institution_coordinators WHERE institution_id = ?
                  )
                ORDER BY ar.department, u.name
                """, (rs, rowNum) -> new EligibleCoordinator(
                        rs.getString("user_id"),
                        rs.getString("user_name"),
                        rs.getString("user_email"),
                        rs.getString("department")
                ), institutionId);
        return new Envelope<>(list, 200);
    }

    @GetMapping("/api/institutions/{institutionId}/cohorts")
    public Envelope<List<Cohort>> listCohorts(
            @PathVariable UUID institutionId,
            @AuthenticationPrincipal PlacementPrincipal principal) {
        requireInstitutionAccess(institutionId, principal);
        List<Cohort> cohorts;
        if (principal.isAuthorizedStaff()) {
            cohorts = jdbc.query("""
                            SELECT c.id, c.institution_id, c.name, c.department, c.batch_year, c.section,
                                   c.created_at, COUNT(cs.user_id) AS student_count
                            FROM institutional.cohorts c
                            LEFT JOIN institutional.cohort_students cs ON cs.cohort_id = c.id
                            WHERE c.institution_id = ?
                            GROUP BY c.id
                            ORDER BY c.batch_year DESC, c.department, c.section
                            """,
                    (rs, rowNum) -> cohort(rs), institutionId);
        } else if (principal.isDeptCoordinator()) {
            cohorts = jdbc.query("""
                            SELECT c.id, c.institution_id, c.name, c.department, c.batch_year, c.section,
                                   c.created_at, COUNT(cs.user_id) AS student_count
                            FROM institutional.cohorts c
                            LEFT JOIN institutional.cohort_students cs ON cs.cohort_id = c.id
                            WHERE c.institution_id = ?
                            GROUP BY c.id
                            ORDER BY c.batch_year DESC, c.department, c.section
                            """,
                    (rs, rowNum) -> cohort(rs), institutionId);
            cohorts = cohorts.stream()
                    .filter(c -> isDepartmentMatch(principal.department(), c.department()))
                    .toList();
        } else {
            cohorts = jdbc.query("""
                            SELECT c.id, c.institution_id, c.name, c.department, c.batch_year, c.section,
                                   c.created_at, COUNT(cs_all.user_id) AS student_count
                            FROM institutional.cohorts c
                            JOIN institutional.cohort_students cs_mine ON cs_mine.cohort_id = c.id AND cs_mine.user_id = ?
                            LEFT JOIN institutional.cohort_students cs_all ON cs_all.cohort_id = c.id
                            WHERE c.institution_id = ?
                            GROUP BY c.id
                            ORDER BY c.batch_year DESC, c.department, c.section
                            """,
                    (rs, rowNum) -> cohort(rs), principal.userId(), institutionId);
        }
        return new Envelope<>(cohorts, 200);
    }

    @PostMapping("/api/institutions/{institutionId}/cohorts")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'PLACEMENT_OFFICER')")
    @Transactional
    @ResponseStatus(HttpStatus.CREATED)
    public Envelope<Cohort> createCohort(@PathVariable UUID institutionId,
                                         @Valid @RequestBody CreateCohort request,
                                         @AuthenticationPrincipal PlacementPrincipal principal) {
        if (!institutionExists(institutionId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Institution not found");
        }
        UUID id = UUID.randomUUID();
        jdbc.update("""
                        INSERT INTO institutional.cohorts (id, institution_id, name, department, batch_year, section)
                        VALUES (?, ?, ?, ?, ?, ?)
                        """, id, institutionId, request.name().trim(), request.department().trim(),
                request.batchYear(), request.section().trim());
        writeAudit(principal, "CREATE_COHORT", "cohort", id.toString(),
                Json.write(java.util.Map.of("institutionId", institutionId.toString(),
                        "department", request.department().trim(), "batchYear", request.batchYear())));
        return new Envelope<>(findCohort(id), 201);
    }

    @PostMapping("/api/cohorts/{cohortId}/enroll-bulk")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'PLACEMENT_OFFICER')")
    @Transactional
    public Envelope<EnrollmentResult> enrollStudents(@PathVariable UUID cohortId,
                                                      @Valid @RequestBody EnrollStudents request,
                                                      @AuthenticationPrincipal PlacementPrincipal principal) {
        if (!cohortExists(cohortId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Cohort not found");
        }
        List<String> userIds = request.userIds().stream().map(String::trim).distinct().toList();
        if (userIds.size() > 500) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A batch can contain at most 500 students");
        }
        Integer foundCount = namedJdbc.queryForObject(
                "SELECT COUNT(*) FROM users WHERE id IN (:ids)",
                new MapSqlParameterSource("ids", userIds), Integer.class);
        if (foundCount == null || foundCount != userIds.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "One or more student IDs do not exist");
        }
        int[][] changes = jdbc.batchUpdate(
                "INSERT INTO institutional.cohort_students (cohort_id, user_id) VALUES (?, ?) ON CONFLICT DO NOTHING",
                userIds, userIds.size(), (ps, userId) -> {
                    ps.setObject(1, cohortId);
                    ps.setString(2, userId);
                });
        int enrolled = 0;
        for (int[] chunk : changes) {
            for (int change : chunk) enrolled += Math.max(change, 0);
        }
        writeAudit(principal, "ENROLL_COHORT_STUDENTS", "cohort", cohortId.toString(),
                Json.write(java.util.Map.of("requested", userIds.size(), "enrolled", enrolled)));
        return new Envelope<>(new EnrollmentResult(userIds.size(), enrolled, userIds.size() - enrolled), 200);
    }

    private void writeAudit(PlacementPrincipal principal, String action, String resourceType,
                            String resourceId, String details) {
        jdbc.update("""
                        INSERT INTO institutional.audit_events
                            (id, actor_user_id, action, resource_type, resource_id, details)
                        VALUES (?, ?, ?, ?, ?, ?::jsonb)
                        """, UUID.randomUUID(), principal.userId(), action, resourceType, resourceId, details);
    }

    private void requireInstitutionAccess(UUID institutionId, PlacementPrincipal principal) {
        if (!institutionExists(institutionId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Institution not found");
        }
        if (principal.isAuthorizedStaff()) return;
        if (principal.isDeptCoordinator()) {
            List<String> departments = jdbc.query("""
                            SELECT department FROM institutional.institution_coordinators
                            WHERE institution_id = ? AND user_id = ?
                            """,
                    (rs, rowNum) -> rs.getString("department"), institutionId, principal.userId());
            if (departments.stream().anyMatch(department -> isDepartmentMatch(principal.department(), department))) return;
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "You are not assigned as a coordinator for this institution and department");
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

    private boolean institutionExists(UUID id) {
        return Boolean.TRUE.equals(jdbc.queryForObject(
                "SELECT EXISTS (SELECT 1 FROM institutional.institutions WHERE id = ?)", Boolean.class, id));
    }

    private boolean cohortExists(UUID id) {
        return Boolean.TRUE.equals(jdbc.queryForObject(
                "SELECT EXISTS (SELECT 1 FROM institutional.cohorts WHERE id = ?)", Boolean.class, id));
    }

    private Institution findInstitution(UUID id) {
        return jdbc.queryForObject("""
                        SELECT id, name, aishe_code, branches, contact_email, created_at
                        FROM institutional.institutions WHERE id = ?
                        """, (rs, rowNum) -> institution(rs), id);
    }

    private Cohort findCohort(UUID id) {
        return jdbc.queryForObject("""
                        SELECT c.id, c.institution_id, c.name, c.department, c.batch_year, c.section,
                               c.created_at, COUNT(cs.user_id) AS student_count
                        FROM institutional.cohorts c
                        LEFT JOIN institutional.cohort_students cs ON cs.cohort_id = c.id
                        WHERE c.id = ? GROUP BY c.id
                        """, (rs, rowNum) -> cohort(rs), id);
    }

    private static Institution institution(ResultSet rs) throws SQLException {
        return institution(rs, true);
    }

    private static Institution institution(ResultSet rs, boolean includeContact) throws SQLException {
        return new Institution(UUID.fromString(rs.getString("id")), rs.getString("name"),
                rs.getString("aishe_code"), Json.readStrings(rs.getString("branches")),
                includeContact ? rs.getString("contact_email") : null,
                rs.getObject("created_at", OffsetDateTime.class));
    }

    private static boolean isDepartmentMatch(String userDept, String cohortDept) {
        if (userDept == null || userDept.isBlank() || "ALL".equalsIgnoreCase(userDept.trim())) return true;
        if (cohortDept == null || cohortDept.isBlank()) return false;
        return normalizeDept(userDept).equalsIgnoreCase(normalizeDept(cohortDept));
    }

    private static String normalizeDept(String dept) {
        String s = dept.toLowerCase(java.util.Locale.ROOT).trim();
        s = s.replace("&", "and").replaceAll("[^a-z0-9]", "");
        if (s.equals("cse") || s.equals("computerscience") || s.equals("computerscienceandengineering")) return "cse";
        if (s.equals("ece") || s.equals("electronicsandcommunication") || s.equals("electronicsandcommunicationengineering")) return "ece";
        if (s.equals("it") || s.equals("informationtechnology")) return "it";
        if (s.equals("eee") || s.equals("electricalandelectronics") || s.equals("electricalandelectronicsengineering")) return "eee";
        if (s.equals("mech") || s.equals("mechanical") || s.equals("mechanicalengineering")) return "mech";
        return s;
    }

    private static Cohort cohort(ResultSet rs) throws SQLException {
        return new Cohort(UUID.fromString(rs.getString("id")), UUID.fromString(rs.getString("institution_id")),
                rs.getString("name"), rs.getString("department"), rs.getInt("batch_year"),
                rs.getString("section"), rs.getInt("student_count"),
                rs.getObject("created_at", OffsetDateTime.class));
    }

    public record Envelope<T>(T data, int status) {}
    public record Institution(UUID id, String name, String aisheCode, List<String> branches,
                              String contactEmail, OffsetDateTime createdAt) {}
    public record Cohort(UUID id, UUID institutionId, String name, String department, int batchYear,
                         String section, int studentCount, OffsetDateTime createdAt) {}
    public record EnrollmentResult(int requested, int enrolled, int alreadyEnrolled) {}
    public record CoordinatorAssignment(UUID institutionId, String userId, String department) {}
    public record CoordinatorDetail(UUID institutionId, String userId, String userName, String userEmail,
                                    String department, String assignedBy, OffsetDateTime assignedAt) {}
    public record EligibleCoordinator(String userId, String userName, String userEmail, String department) {}

    public record AssignCoordinator(@NotBlank @Size(max = 100) String userId) {}
    public record CreateInstitution(@NotBlank @Size(max = 200) String name,
                                    @Size(max = 30) String aisheCode,
                                    @NotEmpty @Size(max = 30) List<@NotBlank @Size(max = 100) String> branches,
                                    @Size(max = 254) String contactEmail) {}
    public record CreateCohort(@NotBlank @Size(max = 160) String name,
                               @NotBlank @Size(max = 100) String department,
                               @NotNull @Min(2000) @Max(2200) Integer batchYear,
                               @NotBlank @Size(max = 30) String section) {}
    public record EnrollStudents(@NotEmpty @Size(max = 500) List<@NotBlank @Size(max = 100) String> userIds) {}

    private static final class Json {
        private static final com.fasterxml.jackson.databind.ObjectMapper MAPPER =
                new com.fasterxml.jackson.databind.ObjectMapper();
        static String write(Object value) {
            try { return MAPPER.writeValueAsString(value); }
            catch (Exception exception) { throw new IllegalArgumentException("Invalid branches", exception); }
        }
        static List<String> readStrings(String value) {
            try { return MAPPER.readValue(value, MAPPER.getTypeFactory().constructCollectionType(List.class, String.class)); }
            catch (Exception exception) { return List.of(); }
        }
    }
}
