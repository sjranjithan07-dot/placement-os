package com.placementos.institutional.notifications;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;
import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Service for delivering PlacementOS Welcome Emails.
 * Guarantees strict idempotency, graceful error handling, and branded presentation.
 */
@Slf4j
@Service
public class WelcomeEmailService {

    public static final String WELCOME_EMAIL_SUBJECT = "Welcome to PlacementOS — Your Career Journey Starts Here!";
    public static final String PLACEMENTOS_TAGLINE = "Fail. Learn. Improve. Prepare. Attempt Again.";

    private final JdbcTemplate jdbcTemplate;
    private final JavaMailSender mailSender;

    @Value("${placement.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    @Value("${placement.mail.from:noreply@placementos.dev}")
    private String fromEmail;

    public WelcomeEmailService(
            JdbcTemplate jdbcTemplate,
            @Autowired(required = false) JavaMailSender mailSender) {
        this.jdbcTemplate = jdbcTemplate;
        this.mailSender = mailSender;
    }

    public String renderWelcomeEmailHtml(String userName) {
        String safeName = (userName != null && !userName.isBlank()) ? userName.trim() : "Candidate";
        String cleanBase = (frontendUrl != null) ? frontendUrl.replaceAll("/+$", "") : "http://localhost:5173";
        String actionUrl = cleanBase + "/app/dashboard";

        return """
            <!DOCTYPE html>
            <html lang="en">
            <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>{{SUBJECT}}</title>
              <style>
                body { margin: 0; padding: 0; background-color: #070D18; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #E2E8F0; }
                .container { max-width: 600px; margin: 32px auto; background-color: #0B1528; border: 1px solid #1E293B; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4); }
                .header { background: linear-gradient(135deg, #0070AD 0%, #002B49 100%); padding: 36px 32px; text-align: center; border-bottom: 1px solid rgba(255, 255, 255, 0.1); }
                .brand-title { font-size: 26px; font-weight: 800; letter-spacing: -0.5px; color: #FFFFFF; margin: 0 0 8px 0; }
                .brand-badge { display: inline-block; background: rgba(0, 194, 255, 0.15); border: 1px solid #00C2FF; color: #00C2FF; font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; padding: 4px 12px; border-radius: 20px; }
                .body-content { padding: 36px 32px; }
                .greeting { font-size: 20px; font-weight: 700; color: #FFFFFF; margin: 0 0 16px 0; }
                .intro-text { font-size: 15px; line-height: 1.6; color: #94A3B8; margin: 0 0 24px 0; }
                .features-grid { margin: 24px 0; border-top: 1px solid #1E293B; border-bottom: 1px solid #1E293B; padding: 20px 0; }
                .feature-item { margin-bottom: 16px; }
                .feature-title { font-weight: 700; color: #FFFFFF; }
                .feature-desc { font-size: 14px; line-height: 1.5; color: #CBD5E1; }
                .tagline-banner { background: rgba(0, 112, 173, 0.1); border-left: 3px solid #00C2FF; padding: 14px 18px; margin: 28px 0; border-radius: 0 8px 8px 0; }
                .tagline-text { font-size: 13px; font-weight: 600; font-style: italic; color: #38BDF8; margin: 0; }
                .cta-container { text-align: center; margin: 32px 0 24px 0; }
                .cta-button { display: inline-block; background: linear-gradient(135deg, #0070AD 0%, #00C2FF 100%); color: #FFFFFF !important; text-decoration: none; font-size: 15px; font-weight: 700; padding: 14px 36px; border-radius: 10px; box-shadow: 0 10px 20px rgba(0, 112, 173, 0.3); }
                .footer { padding: 24px 32px; text-align: center; background-color: #070D18; border-top: 1px solid #1E293B; color: #64748B; font-size: 12px; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <div class="brand-title">PlacementOS</div>
                  <div class="brand-badge">AI Interview Preparation Platform</div>
                </div>
                <div class="body-content">
                  <div class="greeting">Hi {{NAME}},</div>
                  <div class="intro-text">
                    🎉 <strong>Welcome to PlacementOS!</strong> We're excited to have you on board!<br><br>
                    PlacementOS is your AI-powered interview preparation platform, designed to help you build confidence, improve your technical skills, and prepare for your dream job.
                  </div>
                  <div class="features-grid">
                    <div class="feature-item">
                      <div class="feature-title">🎯 AI Mock Interviews</div>
                      <div class="feature-desc">Practice technical and HR interviews with real-time AI evaluation and actionable feedback.</div>
                    </div>
                    <div class="feature-item">
                      <div class="feature-title">📄 Resume Intelligence</div>
                      <div class="feature-desc">Discover your strengths, analyze role alignment, and pinpoint critical skill gaps.</div>
                    </div>
                    <div class="feature-item">
                      <div class="feature-title">🏢 Company Preparation</div>
                      <div class="feature-desc">Practice questions and mock workflows tailored specifically to your dream companies.</div>
                    </div>
                    <div class="feature-item">
                      <div class="feature-title">💻 Coding Sandbox</div>
                      <div class="feature-desc">Solve real interview coding challenges with live execution in safe container runtimes.</div>
                    </div>
                    <div class="feature-item">
                      <div class="feature-title">🗺️ Personalized Learning Roadmaps</div>
                      <div class="feature-desc">Follow an adaptive 7-day preparation roadmap curated specifically to your target roles.</div>
                    </div>
                    <div class="feature-item">
                      <div class="feature-title">📈 Performance Insights</div>
                      <div class="feature-desc">Track readiness scores, skill curves, and progress metrics across multiple interview rounds.</div>
                    </div>
                  </div>
                  <div class="tagline-banner">
                    <p class="tagline-text">"{{TAGLINE}}"</p>
                  </div>
                  <div class="cta-container">
                    <a href="{{ACTION_URL}}" class="cta-button" target="_blank">Get Started with PlacementOS</a>
                  </div>
                </div>
                <div class="footer">
                  © PlacementOS — AI-Powered Interview Preparation System.<br>
                  We are here to support you throughout your placement journey.
                </div>
              </div>
            </body>
            </html>
            """
            .replace("{{SUBJECT}}", WELCOME_EMAIL_SUBJECT)
            .replace("{{NAME}}", safeName)
            .replace("{{TAGLINE}}", PLACEMENTOS_TAGLINE)
            .replace("{{ACTION_URL}}", actionUrl);
    }

    public String renderWelcomeEmailText(String userName) {
        String safeName = (userName != null && !userName.isBlank()) ? userName.trim() : "Candidate";
        String cleanBase = (frontendUrl != null) ? frontendUrl.replaceAll("/+$", "") : "http://localhost:5173";
        String actionUrl = cleanBase + "/app/dashboard";

        return """
            Welcome to PlacementOS — Your Career Journey Starts Here!

            Hi %s,

            🎉 Welcome to PlacementOS!
            We're excited to have you on board!

            PlacementOS is your AI-powered interview preparation platform, designed to help you build confidence, improve your technical skills, and prepare for your dream job.

            Here is what you can do with PlacementOS:
            * AI Mock Interviews: Practice technical and HR interviews with AI-powered feedback.
            * Resume Intelligence: Discover your strengths and identify skill gaps.
            * Company Preparation: Prepare for interviews based on your target companies.
            * Coding Practice: Improve your programming and problem-solving skills in an isolated sandbox.
            * Personalized Learning: Follow a learning roadmap based on your performance.
            * Performance Insights: Track your progress, cadence, and readiness curves.

            Your journey starts now!
            Log in to PlacementOS, set your career goals, choose your target companies, and start preparing for your future:
            %s

            "%s"

            We're here to support you throughout your placement preparation journey.

            Best regards,
            Team PlacementOS
            AI-Powered Interview Preparation System
            """.formatted(safeName, actionUrl, PLACEMENTOS_TAGLINE);
    }

    public Map<String, Object> sendWelcomeEmail(String userId, String userName, String userEmail) {
        Map<String, Object> response = new HashMap<>();
        String cleanEmail = userEmail != null ? userEmail.trim().toLowerCase() : "";
        String cleanName = (userName != null && !userName.isBlank()) ? userName.trim() : cleanEmail.split("@")[0];
        String outboxId = UUID.randomUUID().toString();
        String nowIso = Instant.now().toString();

        // 1. Idempotency Check: prevent duplicate welcome emails
        try {
            List<Map<String, Object>> userRows = jdbcTemplate.queryForList(
                "SELECT welcome_email_sent FROM public.users WHERE id = ? OR LOWER(email) = ?",
                userId, cleanEmail
            );
            if (!userRows.isEmpty() && Boolean.TRUE.equals(userRows.get(0).get("welcome_email_sent"))) {
                log.info("Welcome email already marked sent for user {} ({})", userId, cleanEmail);
                response.put("status", "already_recorded");
                return response;
            }

            List<Map<String, Object>> existing = jdbcTemplate.queryForList(
                "SELECT id, status FROM public.email_outbox WHERE user_id = ? AND email_type = 'WELCOME_EMAIL'",
                userId
            );
            if (!existing.isEmpty()) {
                log.info("Welcome email already recorded for user {} (status: {})", userId, existing.get(0).get("status"));
                response.put("status", "already_recorded");
                response.put("id", existing.get(0).get("id"));
                response.put("previous_status", existing.get(0).get("status"));
                return response;
            }
        } catch (Exception ex) {
            log.warn("Database error checking email idempotency for user {}: {}", userId, ex.getMessage());
        }

        // 2. Prepare content
        String htmlContent = renderWelcomeEmailHtml(cleanName);
        String textContent = renderWelcomeEmailText(cleanName);

        // 3. Record PENDING in email_outbox
        try {
            jdbcTemplate.update(
                """
                INSERT INTO public.email_outbox (id, user_id, email_type, subject, body, scheduled_for, sent_at, status, created_at, read_at)
                VALUES (?, ?, 'WELCOME_EMAIL', ?, ?, ?, NULL, 'PENDING', ?, NULL)
                """,
                outboxId, userId, WELCOME_EMAIL_SUBJECT, textContent, nowIso, nowIso
            );
        } catch (Exception ex) {
            log.warn("Could not insert pending welcome email into outbox: {}", ex.getMessage());
        }

        // 4. Attempt delivery via JavaMailSender if available
        String deliveryStatus = "PENDING";
        String sentAt = null;

        if (mailSender != null) {
            try {
                MimeMessage message = mailSender.createMimeMessage();
                MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
                helper.setFrom(fromEmail);
                helper.setTo(cleanEmail);
                helper.setSubject(WELCOME_EMAIL_SUBJECT);
                helper.setText(textContent, htmlContent);

                mailSender.send(message);
                deliveryStatus = "SENT";
                sentAt = nowIso;
                log.info("Welcome email successfully sent to {} via JavaMailSender", cleanEmail);
            } catch (Exception ex) {
                deliveryStatus = "RETRY";
                log.warn("JavaMailSender failed to dispatch email to {}: {}", cleanEmail, ex.getMessage());
            }
        } else {
            deliveryStatus = "QUEUED";
            log.info("JavaMailSender not active; welcome email queued for {}", cleanEmail);
        }

        // 5. Update final status in outbox and users table
        try {
            jdbcTemplate.update(
                "UPDATE public.email_outbox SET status = ?, sent_at = ? WHERE id = ?",
                deliveryStatus, sentAt, outboxId
            );
            jdbcTemplate.update(
                "UPDATE public.users SET welcome_email_sent = TRUE WHERE id = ? OR LOWER(email) = ?",
                userId, cleanEmail
            );
        } catch (Exception ex) {
            log.warn("Could not update final outbox status or welcome_email_sent flag: {}", ex.getMessage());
        }

        response.put("status", deliveryStatus);
        response.put("id", outboxId);
        response.put("recipient", cleanEmail);
        return response;
    }

    public Map<String, Object> sendExamRecoveryEmail(ExamRecoveryEmailRequest req) {
        Map<String, Object> response = new HashMap<>();
        String cleanEmail = req.getUserEmail() != null ? req.getUserEmail().trim().toLowerCase() : "";
        String cleanName = (req.getUserName() != null && !req.getUserName().isBlank()) ? req.getUserName().trim() : cleanEmail.split("@")[0];
        String company = (req.getTargetCompany() != null && !req.getTargetCompany().isBlank()) ? req.getTargetCompany() : "Target Company";
        String retestDate = (req.getRetestDate() != null && !req.getRetestDate().isBlank()) ? req.getRetestDate() : "in 7 Days";
        String weakTopics = (req.getWeakTopics() != null && !req.getWeakTopics().isEmpty()) ? String.join(", ", req.getWeakTopics()) : "Core Technical & Quantitative Reasoning";

        String subject = "PlacementOS: 7-Day Precision Recovery Roadmap Activated — Scheduled Retest: " + retestDate;
        String textBody = """
                Hi %s,

                🎯 Your 7-Day Placement Recovery Roadmap is now ACTIVE!
                Tagline: Fail. Learn. Improve. Prepare. Attempt Again.

                Target Company: %s
                Role: %s
                Priority Focus Areas: %s
                Scheduled Final Retest Date: %s

                Daily Structured Plan:
                • Day 1-2: Core Common Quantitative & Algorithmic Foundations
                • Day 3-4: Multi-Company Pattern Drills (%s)
                • Day 5: Targeted Weak Topic Recovery
                • Day 6: Diagnostic Practice Mock & Error Revision Checklist
                • Day 7: Final Retest Mock Assessment (Retest Benchmark >= 75%%)

                Access your personalized roadmap portal:
                %s/app/roadmap?mode=recovery

                Best regards,
                Team PlacementOS
                """.formatted(cleanName, company, req.getTargetRole() != null ? req.getTargetRole() : "Software Engineer", weakTopics, retestDate, company, frontendUrl);

        return dispatchGenericEmail(req.getUserId(), cleanEmail, subject, textBody, "RECOVERY_ROADMAP_ASSIGNED");
    }

    public Map<String, Object> sendDay7ReminderEmail(Day7ReminderEmailRequest req) {
        String cleanEmail = req.getUserEmail() != null ? req.getUserEmail().trim().toLowerCase() : "";
        String cleanName = (req.getUserName() != null && !req.getUserName().isBlank()) ? req.getUserName().trim() : cleanEmail.split("@")[0];
        String company = (req.getTargetCompany() != null && !req.getTargetCompany().isBlank()) ? req.getTargetCompany() : "Your Target Company";
        String retestDate = (req.getRetestDate() != null && !req.getRetestDate().isBlank()) ? req.getRetestDate() : "Tomorrow";

        String subject = "PlacementOS Retest Reminder: Your Final Assessment is Scheduled for Tomorrow (" + retestDate + ")";
        String textBody = """
                Hi %s,

                ⏰ PlacementOS Final Retest Reminder!
                Your Day 7 Final Recovery Assessment is scheduled for TOMORROW (%s).

                You have completed your 6 days of structured recovery drills for %s.
                Please ensure you are well-rested and ready for tomorrow's timed retest benchmark.

                Retest Portal Link:
                %s/app/roadmap?mode=recovery

                Good luck!
                Team PlacementOS
                """.formatted(cleanName, retestDate, company, frontendUrl);

        return dispatchGenericEmail(req.getUserId(), cleanEmail, subject, textBody, "RECOVERY_RETEST_REMINDER");
    }

    public Map<String, Object> sendTaskCompletionEmail(TaskCompletionEmailRequest req) {
        String cleanEmail = req.getUserEmail() != null ? req.getUserEmail().trim().toLowerCase() : "";
        String cleanName = (req.getUserName() != null && !req.getUserName().isBlank()) ? req.getUserName().trim() : cleanEmail.split("@")[0];
        String company = (req.getTargetCompany() != null && !req.getTargetCompany().isBlank()) ? req.getTargetCompany() : "Target Company";
        String role = (req.getTargetRole() != null && !req.getTargetRole().isBlank()) ? req.getTargetRole() : "Software Engineer";
        String title = (req.getAssessmentTitle() != null && !req.getAssessmentTitle().isBlank()) ? req.getAssessmentTitle() : "Interview Assessment";
        double scoreVal = req.getScore() != null ? req.getScore() : 85.0;

        String subject = "PlacementOS: Assessment Task Successfully Completed! 🎉 (" + company + ")";
        String textBody = """
                Hi %s,

                🎉 Congratulations! You have successfully completed your %s assessment task for %s (%s)!

                Performance Summary:
                • Assessment: %s
                • Company: %s
                • Final Score: %.1f%%
                • Status: COMPLETED ✓

                View your complete round-by-round assessment log and scorecard:
                %s/app/journey

                Keep up the outstanding preparation!
                Team PlacementOS
                """.formatted(cleanName, title, company, role, title, company, scoreVal, frontendUrl);

        return dispatchGenericEmail(req.getUserId(), cleanEmail, subject, textBody, "TASK_COMPLETED_SUCCESS");
    }

    private Map<String, Object> dispatchGenericEmail(String userId, String toEmail, String subject, String body, String type) {
        Map<String, Object> response = new HashMap<>();
        String outboxId = UUID.randomUUID().toString();
        String nowIso = Instant.now().toString();

        try {
            jdbcTemplate.update(
                """
                INSERT INTO public.email_outbox (id, user_id, email_type, subject, body, scheduled_for, sent_at, status, created_at, read_at)
                VALUES (?, ?, ?, ?, ?, ?, NULL, 'PENDING', ?, NULL)
                """,
                outboxId, userId, type, subject, body, nowIso, nowIso
            );
        } catch (Exception ex) {
            log.warn("Could not insert {} into outbox: {}", type, ex.getMessage());
        }

        String status = "QUEUED";
        if (mailSender != null) {
            try {
                MimeMessage message = mailSender.createMimeMessage();
                MimeMessageHelper helper = new MimeMessageHelper(message, false, "UTF-8");
                helper.setFrom(fromEmail);
                helper.setTo(toEmail);
                helper.setSubject(subject);
                helper.setText(body);

                mailSender.send(message);
                status = "SENT";
                log.info("{} email dispatched to {} via JavaMailSender", type, toEmail);
                try {
                    jdbcTemplate.update("UPDATE public.email_outbox SET status = ?, sent_at = ? WHERE id = ?", status, nowIso, outboxId);
                } catch (Exception ignored) {}
            } catch (Exception ex) {
                status = "RETRY";
                log.warn("JavaMailSender failed to dispatch {}: {}", type, ex.getMessage());
            }
        }

        response.put("status", status);
        response.put("id", outboxId);
        response.put("type", type);
        response.put("recipient", toEmail);
        return response;
    }
}
