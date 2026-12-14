package com.placementos.institutional.feedback;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class FeedbackService {

    private final FeedbackRepository feedbackRepository;
    private final JdbcTemplate jdbcTemplate;

    @Transactional
    public Map<String, Object> submitFeedback(String userId, String email, String message) {
        if (message == null || message.trim().isBlank()) {
            throw new IllegalArgumentException("Feedback message cannot be empty.");
        }
        if (email == null || email.trim().isBlank() || !email.contains("@")) {
            throw new IllegalArgumentException("A valid email address is required.");
        }

        String cleanEmail = email.trim().toLowerCase();
        String cleanMessage = message.trim();
        String feedbackId = UUID.randomUUID().toString();
        String nowIso = Instant.now().toString();

        // 1. Save to Feedback entity (public.feedback table)
        Feedback feedback = Feedback.builder()
                .id(feedbackId)
                .userId(userId)
                .email(cleanEmail)
                .feedbackMessage(cleanMessage)
                .createdAt(nowIso)
                .build();

        feedbackRepository.save(feedback);
        log.info("Saved feedback from {} ({})", cleanEmail, feedbackId);

        // 2. Also record in public.suggestions for backward compatibility with existing systems
        try {
            jdbcTemplate.update("""
                INSERT INTO public.suggestions (id, user_id, category, title, message, status, created_at, updated_at)
                VALUES (?, ?, 'GENERAL', 'User Feedback', ?, 'PENDING', ?, ?)
                ON CONFLICT (id) DO NOTHING
            """, feedbackId, (userId != null ? userId : "guest"), cleanMessage, nowIso, nowIso);
        } catch (Exception ex) {
            log.warn("Non-fatal: could not dual-write feedback to suggestions: {}", ex.getMessage());
        }

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Thank you! Your feedback has been submitted successfully.");
        response.put("feedback_id", feedbackId);
        response.put("created_at", nowIso);
        return response;
    }

    public List<Feedback> getAllFeedbacks() {
        return feedbackRepository.findAllByOrderByCreatedAtDesc();
    }

    public long getTotalFeedbackCount() {
        return feedbackRepository.count();
    }
}

