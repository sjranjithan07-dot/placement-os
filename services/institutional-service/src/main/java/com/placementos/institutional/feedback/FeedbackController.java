package com.placementos.institutional.feedback;

import com.placementos.institutional.security.PlacementPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Slf4j
@RestController
@RequiredArgsConstructor
@Tag(name = "Feedback", description = "Student feedback collection and submission")
public class FeedbackController {

    private final FeedbackService feedbackService;

    @PostMapping({"/api/institutional/feedback", "/api/feedback"})
    @Operation(summary = "Submit Feedback", description = "Records candidate feedback associated with their email")
    public ResponseEntity<?> submitFeedback(
            @AuthenticationPrincipal PlacementPrincipal principal,
            @RequestBody Map<String, String> payload) {

        String message = payload.get("feedback_message");
        if (message == null) {
            message = payload.get("feedbackMessage");
        }
        if (message == null) {
            message = payload.get("message");
        }

        String email = payload.get("email");
        String userId = null;

        if (principal != null) {
            userId = principal.userId();
            if (email == null || email.isBlank()) {
                email = principal.email();
            }
        }

        try {
            Map<String, Object> result = feedbackService.submitFeedback(userId, email, message);
            return ResponseEntity.status(HttpStatus.CREATED).body(result);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "detail", e.getMessage(),
                    "message", e.getMessage()
            ));
        } catch (Exception e) {
            log.error("Feedback submission error", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "success", false,
                    "detail", "Unable to submit feedback. Please try again.",
                    "message", "Unable to submit feedback. Please try again."
            ));
        }
    }
}

