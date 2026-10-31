package com.placementos.institutional.admin;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@Slf4j
@RestController
@RequestMapping("/api/institutional/admin")
@RequiredArgsConstructor
@Tag(name = "Institutional Admin", description = "Administration gateway for student logins and feedback management")
public class InstitutionalAdminController {

    private final JdbcTemplate jdbcTemplate;

    @GetMapping("/students")
    @Operation(summary = "List Candidate Logins", description = "Retrieves registered candidates, their last login timestamps, and assessment counts")
    public ResponseEntity<Map<String, Object>> listStudents(
            @RequestParam(value = "search", required = false) String search) {
        log.info("Fetching student logins via Spring Boot Admin (filter: {})", search);

        String sql = """
                SELECT u.id, u.name, u.email, u.created_at, u.last_login_at,
                       COALESCE(att_count.total, 0) AS attempts_count,
                       COALESCE(p.payload, '{}') AS profile_raw
                FROM public.users u
                LEFT JOIN (
                    SELECT user_id, COUNT(*) as total FROM public.attempts GROUP BY user_id
                ) att_count ON att_count.user_id = u.id
                LEFT JOIN public.profiles p ON p.user_id = u.id
                WHERE (? IS NULL OR LOWER(u.name) LIKE LOWER(?) OR LOWER(u.email) LIKE LOWER(?))
                ORDER BY COALESCE(u.last_login_at, u.created_at) DESC
                LIMIT 200
                """;

        String searchPattern = (search != null && !search.isBlank()) ? "%" + search.trim() + "%" : null;

        List<Map<String, Object>> students = new ArrayList<>();
        try {
            students = jdbcTemplate.query(sql, (rs, rowNum) -> {
                Map<String, Object> map = new HashMap<>();
                map.put("id", rs.getString("id"));
                map.put("name", rs.getString("name"));
                map.put("email", rs.getString("email"));
                map.put("created_at", rs.getString("created_at"));
                map.put("last_login_at", rs.getString("last_login_at"));
                map.put("attempts_count", rs.getInt("attempts_count"));
                map.put("branch", "Computer Science & Engineering");
                map.put("college", "PlacementOS Partner Institute");
                map.put("target_role", "Software Engineer");
                return map;
            }, searchPattern, searchPattern, searchPattern);
        } catch (Exception ex) {
            log.warn("Database query for student logins encountered an error: {}", ex.getMessage());
        }

        Map<String, Object> result = new HashMap<>();
        result.put("data", students);
        result.put("count", students.size());
        result.put("status", 200);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/feedback")
    @Operation(summary = "List Student Feedback", description = "Retrieves student feedback and feature suggestions")
    public ResponseEntity<Map<String, Object>> listFeedback(
            @RequestParam(value = "status", required = false) String status) {
        log.info("Fetching student feedback via Spring Boot Admin (status filter: {})", status);

        String sql = """
                SELECT s.id, s.user_id, s.category, s.title, s.message, s.target_company,
                       s.status, s.admin_reply, s.created_at, s.updated_at,
                       u.name AS user_name, u.email AS user_email
                FROM public.suggestions s
                JOIN public.users u ON u.id = s.user_id
                WHERE (? IS NULL OR s.status = ?)
                ORDER BY s.created_at DESC
                LIMIT 200
                """;

        String statusParam = (status != null && !status.equalsIgnoreCase("all") && !status.isBlank()) ? status : null;

        List<Map<String, Object>> feedbacks = new ArrayList<>();
        try {
            feedbacks = jdbcTemplate.query(sql, (rs, rowNum) -> {
                Map<String, Object> map = new HashMap<>();
                map.put("id", rs.getString("id"));
                map.put("user_id", rs.getString("user_id"));
                map.put("category", rs.getString("category"));
                map.put("title", rs.getString("title"));
                map.put("message", rs.getString("message"));
                map.put("target_company", rs.getString("target_company"));
                map.put("status", rs.getString("status"));
                map.put("admin_reply", rs.getString("admin_reply"));
                map.put("created_at", rs.getString("created_at"));
                map.put("updated_at", rs.getString("updated_at"));
                map.put("user_name", rs.getString("user_name"));
                map.put("user_email", rs.getString("user_email"));
                return map;
            }, statusParam, statusParam);
        } catch (Exception ex) {
            log.warn("Database query for suggestions encountered an error: {}", ex.getMessage());
        }

        Map<String, Object> result = new HashMap<>();
        result.put("data", feedbacks);
        result.put("count", feedbacks.size());
        result.put("status", 200);
        return ResponseEntity.ok(result);
    }

    @PatchMapping("/feedback/{id}")
    @Operation(summary = "Update Feedback Status and Reply", description = "Updates status and records administrative reply for student feedback")
    public ResponseEntity<Map<String, Object>> updateFeedback(
            @PathVariable("id") String id,
            @RequestBody Map<String, String> payload) {
        String newStatus = payload.getOrDefault("status", "REVIEWED");
        String adminReply = payload.get("admin_reply") != null ? payload.get("admin_reply") : payload.get("reply");
        String nowIso = Instant.now().toString();

        log.info("Updating feedback {} to status {} via Spring Boot Admin", id, newStatus);

        try {
            jdbcTemplate.update(
                "UPDATE public.suggestions SET status = ?, admin_reply = ?, updated_at = ? WHERE id = ?",
                newStatus, adminReply, nowIso, id
            );
        } catch (Exception ex) {
            log.warn("Could not update suggestion in database: {}", ex.getMessage());
        }

        Map<String, Object> result = new HashMap<>();
        result.put("id", id);
        result.put("status", newStatus);
        result.put("admin_reply", adminReply);
        result.put("updated_at", nowIso);
        return ResponseEntity.ok(result);
    }
}
