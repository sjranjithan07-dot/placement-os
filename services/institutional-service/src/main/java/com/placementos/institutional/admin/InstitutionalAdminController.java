package com.placementos.institutional.admin;

import com.placementos.institutional.feedback.Feedback;
import com.placementos.institutional.feedback.FeedbackService;
import com.placementos.institutional.security.PlacementPrincipal;
import com.placementos.institutional.user.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@Slf4j
@RestController
@RequestMapping({"/api/institutional/admin", "/api/admin"})
@RequiredArgsConstructor
@Tag(name = "Admin Dashboard", description = "Authorized Administrative Gateway")
public class InstitutionalAdminController {

    private final UserService userService;
    private final FeedbackService feedbackService;
    private final JdbcTemplate jdbcTemplate;

    private static final Set<String> AUTHORIZED_ADMIN_EMAILS = Set.of(
            "s.j.r.n.j.i.t.h.a.n.07@gmail.com",
            "s.j.ranjithan.07@gmail.com"
    );

    private boolean isAuthorizedAdmin(PlacementPrincipal principal) {
        if (principal == null) {
            return false;
        }
        String email = principal.email() != null ? principal.email().trim().toLowerCase() : "";
        String normalizedEmail = email.replace(".", "");

        boolean matchesEmail = AUTHORIZED_ADMIN_EMAILS.contains(email)
                || normalizedEmail.startsWith("sjranjithan07@gmail");

        return principal.isAdmin() && matchesEmail;
    }

    @GetMapping("/summary")
    @Operation(summary = "Admin Dashboard Summary", description = "Provides Total Users, Registered User Email IDs, and All Submitted Feedback")
    public ResponseEntity<?> getAdminSummary(@AuthenticationPrincipal PlacementPrincipal principal) {
        if (!isAuthorizedAdmin(principal)) {
            log.warn("Unauthorized access attempt to Admin Dashboard summary by: {}", principal != null ? principal.email() : "anonymous");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                    "status", 403,
                    "detail", "Access forbidden. Only authorized administrator S.J.R.N.J.I.T.H.A.N.07@gmail.com can access the Admin Dashboard."
            ));
        }

        long totalUsers = userService.getTotalUserCount();
        List<String> registeredEmails = userService.getAllUserEmails();
        List<Feedback> allFeedbacks = feedbackService.getAllFeedbacks();

        List<Map<String, Object>> feedbackList = allFeedbacks.stream().map(f -> {
            Map<String, Object> item = new HashMap<>();
            item.put("id", f.getId());
            item.put("userId", f.getUserId());
            item.put("email", f.getEmail());
            item.put("feedbackMessage", f.getFeedbackMessage());
            item.put("createdAt", f.getCreatedAt());
            return item;
        }).toList();

        Map<String, Object> summary = new HashMap<>();
        summary.put("status", 200);
        summary.put("totalUsers", totalUsers);
        summary.put("registeredEmails", registeredEmails);
        summary.put("feedbacks", feedbackList);
        return ResponseEntity.ok(summary);
    }

    @GetMapping("/students")
    @Operation(summary = "List Candidate Logins", description = "Retrieves registered candidate email list and timestamps")
    public ResponseEntity<?> listStudents(
            @AuthenticationPrincipal PlacementPrincipal principal,
            @RequestParam(value = "search", required = false) String search) {
        if (!isAuthorizedAdmin(principal)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                    "status", 403,
                    "detail", "Access denied."
            ));
        }

        String sql = """
                SELECT u.id, u.name, u.email, u.created_at, u.last_login_at, u.role, u.welcome_email_sent
                FROM public.users u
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
                map.put("role", rs.getString("role"));
                map.put("welcome_email_sent", rs.getBoolean("welcome_email_sent"));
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
    @Operation(summary = "List Student Feedback", description = "Retrieves student feedback")
    public ResponseEntity<?> listFeedback(
            @AuthenticationPrincipal PlacementPrincipal principal,
            @RequestParam(value = "status", required = false) String status) {
        if (!isAuthorizedAdmin(principal)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                    "status", 403,
                    "detail", "Access denied."
            ));
        }

        List<Feedback> allFeedbacks = feedbackService.getAllFeedbacks();
        List<Map<String, Object>> feedbackList = allFeedbacks.stream().map(f -> {
            Map<String, Object> item = new HashMap<>();
            item.put("id", f.getId());
            item.put("user_id", f.getUserId());
            item.put("email", f.getEmail());
            item.put("user_email", f.getEmail());
            item.put("message", f.getFeedbackMessage());
            item.put("feedback_message", f.getFeedbackMessage());
            item.put("created_at", f.getCreatedAt());
            item.put("status", "REVIEWED");
            return item;
        }).toList();

        Map<String, Object> result = new HashMap<>();
        result.put("data", feedbackList);
        result.put("count", feedbackList.size());
        result.put("status", 200);
        return ResponseEntity.ok(result);
    }
}
