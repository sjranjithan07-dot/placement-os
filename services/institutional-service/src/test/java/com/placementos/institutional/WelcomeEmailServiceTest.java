package com.placementos.institutional;

import com.placementos.institutional.notifications.WelcomeEmailService;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Properties;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WelcomeEmailServiceTest {

    @Mock
    private JdbcTemplate jdbcTemplate;

    @Mock
    private JavaMailSender mailSender;

    private WelcomeEmailService welcomeEmailService;

    @BeforeEach
    void setUp() {
        welcomeEmailService = new WelcomeEmailService(jdbcTemplate, mailSender);
        ReflectionTestUtils.setField(welcomeEmailService, "frontendUrl", "http://localhost:5173");
        ReflectionTestUtils.setField(welcomeEmailService, "fromEmail", "noreply@placementos.dev");
    }

    @Test
    @DisplayName("Email HTML template contains all required branding, features, and tagline")
    void testRenderWelcomeEmailHtml() {
        String html = welcomeEmailService.renderWelcomeEmailHtml("John Doe");

        assertNotNull(html);
        assertTrue(html.contains("Hi John Doe,"), "Must include personalized recipient greeting");
        assertTrue(html.contains("Fail. Learn. Improve. Prepare. Attempt Again."), "Must include official PlacementOS tagline");
        assertTrue(html.contains("AI Mock Interviews"), "Must mention AI Mock Interviews");
        assertTrue(html.contains("Resume Intelligence"), "Must mention Resume Intelligence");
        assertTrue(html.contains("Company Preparation"), "Must mention Company Preparation");
        assertTrue(html.contains("Coding Sandbox"), "Must mention Coding Sandbox");
        assertTrue(html.contains("Personalized Learning Roadmaps"), "Must mention Personalized Roadmaps");
        assertTrue(html.contains("Performance Insights"), "Must mention Performance Insights");
        assertTrue(html.contains("http://localhost:5173/app/dashboard"), "Must link CTA to frontend URL");
    }

    @Test
    @DisplayName("Welcome email is not re-sent if already recorded in email_outbox (Idempotency)")
    void testIdempotencyPreventsDuplicateDelivery() {
        when(jdbcTemplate.queryForList(anyString(), eq("user-123")))
                .thenReturn(List.of(Map.of("id", "existing-outbox-uuid", "status", "SENT")));

        Map<String, Object> result = welcomeEmailService.sendWelcomeEmail("user-123", "John Doe", "john@example.com");

        assertEquals("already_recorded", result.get("status"));
        assertEquals("existing-outbox-uuid", result.get("id"));
        verify(mailSender, never()).send(any(MimeMessage.class));
        verify(jdbcTemplate, never()).update(startsWith("INSERT INTO public.email_outbox"), any(), any(), any(), any(), any(), any());
    }

    @Test
    @DisplayName("Successful welcome email delivery dispatches message and marks status as SENT")
    void testSuccessfulWelcomeEmailDispatch() {
        when(jdbcTemplate.queryForList(anyString(), eq("new-user-456")))
                .thenReturn(Collections.emptyList());

        MimeMessage mimeMessage = new MimeMessage(Session.getInstance(new Properties()));
        when(mailSender.createMimeMessage()).thenReturn(mimeMessage);

        Map<String, Object> result = welcomeEmailService.sendWelcomeEmail("new-user-456", "Alice", "alice@example.com");

        assertEquals("SENT", result.get("status"));
        assertEquals("alice@example.com", result.get("recipient"));
        verify(mailSender, times(1)).send(any(MimeMessage.class));
        verify(jdbcTemplate, times(1)).update(startsWith("INSERT INTO public.email_outbox"), any(), any(), any(), any(), any(), any());
        verify(jdbcTemplate, times(1)).update(startsWith("UPDATE public.email_outbox SET status = ?, sent_at = ?"), eq("SENT"), any(), any());
    }

    @Test
    @DisplayName("SMTP / MailSender failures are handled gracefully and recorded as RETRY without throwing")
    void testMailSenderFailureHandledGracefully() {
        when(jdbcTemplate.queryForList(anyString(), eq("user-error-789")))
                .thenReturn(Collections.emptyList());

        MimeMessage mimeMessage = new MimeMessage(Session.getInstance(new Properties()));
        when(mailSender.createMimeMessage()).thenReturn(mimeMessage);
        doThrow(new MailSendException("SMTP connection timed out"))
                .when(mailSender).send(any(MimeMessage.class));

        Map<String, Object> result = welcomeEmailService.sendWelcomeEmail("user-error-789", "Bob", "bob@example.com");

        assertEquals("RETRY", result.get("status"));
        verify(jdbcTemplate, times(1)).update(startsWith("UPDATE public.email_outbox SET status = ?, sent_at = ?"), eq("RETRY"), isNull(), any());
    }
}
