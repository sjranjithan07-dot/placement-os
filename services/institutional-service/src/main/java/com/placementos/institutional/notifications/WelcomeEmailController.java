package com.placementos.institutional.notifications;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/institutional/notifications")
@RequiredArgsConstructor
@Tag(name = "Notifications", description = "Candidate notification triggers and welcome email delivery")
public class WelcomeEmailController {

    private final WelcomeEmailService welcomeEmailService;

    @PostMapping("/welcome-email")
    @Operation(summary = "Send Welcome Email", description = "Dispatches a branded PlacementOS welcome email with duplicate delivery protection")
    public ResponseEntity<Map<String, Object>> sendWelcomeEmail(@Valid @RequestBody WelcomeEmailRequest request) {
        log.info("Received request to dispatch welcome email to user {}", request.getUserId());
        Map<String, Object> result = welcomeEmailService.sendWelcomeEmail(
                request.getUserId(),
                request.getUserName(),
                request.getUserEmail()
        );
        return ResponseEntity.ok(result);
    }

    @PostMapping("/exam-recovery-email")
    @Operation(summary = "Send Exam Recovery Email", description = "Dispatches the 7-day recovery roadmap activation email upon assessment failure")
    public ResponseEntity<Map<String, Object>> sendExamRecoveryEmail(@Valid @RequestBody ExamRecoveryEmailRequest request) {
        log.info("Received request to dispatch exam recovery email to user {}", request.getUserId());
        Map<String, Object> result = welcomeEmailService.sendExamRecoveryEmail(request);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/day7-reminder-email")
    @Operation(summary = "Send Day 7 Retest Reminder Email", description = "Dispatches the Day 7 final assessment reminder email (Exam scheduled for tomorrow)")
    public ResponseEntity<Map<String, Object>> sendDay7ReminderEmail(@Valid @RequestBody Day7ReminderEmailRequest request) {
        log.info("Received request to dispatch day 7 reminder email to user {}", request.getUserId());
        Map<String, Object> result = welcomeEmailService.sendDay7ReminderEmail(request);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/task-completion-email")
    @Operation(summary = "Send Task Completion Email", description = "Dispatches completion notification email when candidate finishes a company assessment")
    public ResponseEntity<Map<String, Object>> sendTaskCompletionEmail(@Valid @RequestBody TaskCompletionEmailRequest request) {
        log.info("Received request to dispatch task completion email to user {}", request.getUserId());
        Map<String, Object> result = welcomeEmailService.sendTaskCompletionEmail(request);
        return ResponseEntity.ok(result);
    }
}
