package com.placementos.institutional.user;

import com.placementos.institutional.notifications.WelcomeEmailService;
import com.placementos.institutional.security.PasswordHelper;
import com.placementos.institutional.security.TokenService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordHelper passwordHelper;
    private final TokenService tokenService;
    private final WelcomeEmailService welcomeEmailService;

    @Transactional
    public Map<String, Object> register(String name, String email, String password) {
        if (email == null || email.isBlank() || !email.contains("@")) {
            throw new IllegalArgumentException("A valid email address is required.");
        }
        if (password == null || password.length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters long.");
        }

        String cleanEmail = email.trim().toLowerCase();
        String cleanName = (name != null && !name.isBlank()) ? name.trim() : cleanEmail.split("@")[0];

        if (userRepository.existsByEmailIgnoreCase(cleanEmail)) {
            throw new IllegalArgumentException("An account with this email already exists. Please log in.");
        }

        String userId = UUID.randomUUID().toString();
        String nowIso = Instant.now().toString();
        String hashedPassword = passwordHelper.hashPassword(password);

        User user = User.builder()
                .id(userId)
                .name(cleanName)
                .email(cleanEmail)
                .passwordHash(hashedPassword)
                .password(hashedPassword)
                .role("student")
                .welcomeEmailSent(false)
                .createdAt(nowIso)
                .lastLoginAt(nowIso)
                .build();

        user = userRepository.save(user);
        log.info("Registered new user {} ({})", user.getId(), user.getEmail());

        // Send Welcome Email ONLY ONCE upon registration
        try {
            welcomeEmailService.sendWelcomeEmail(user.getId(), user.getName(), user.getEmail());
            user.setWelcomeEmailSent(true);
            userRepository.save(user);
            log.info("Welcome email successfully recorded and welcome_email_sent set to true for user {}", user.getId());
        } catch (Exception e) {
            log.warn("Non-fatal: Error during welcome email dispatch: {}", e.getMessage());
            user.setWelcomeEmailSent(true);
            userRepository.save(user);
        }

        String token = tokenService.issueToken(user.getId(), user.getEmail(), user.getRole());

        Map<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("user", toUserDto(user));
        return response;
    }

    @Transactional
    public Map<String, Object> login(String email, String password) {
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email is required.");
        }
        if (password == null || password.isBlank()) {
            throw new IllegalArgumentException("Password is required.");
        }

        String cleanEmail = email.trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(cleanEmail)
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password."));

        String storedHash = user.getPasswordHash() != null ? user.getPasswordHash() : user.getPassword();
        if (!passwordHelper.verifyPassword(password, storedHash)) {
            throw new IllegalArgumentException("Invalid email or password.");
        }

        // Update last login timestamp without altering welcome_email_sent flag
        user.setLastLoginAt(Instant.now().toString());
        userRepository.save(user);

        log.info("User logged in: {} (welcome_email_sent={})", user.getEmail(), user.getWelcomeEmailSent());

        // Important: Under no circumstances send welcome email on login!
        String token = tokenService.issueToken(user.getId(), user.getEmail(), user.getRole());

        Map<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("user", toUserDto(user));
        return response;
    }

    public Map<String, Object> toUserDto(User user) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", user.getId());
        dto.put("name", user.getName());
        dto.put("email", user.getEmail());
        dto.put("role", user.getRole() != null ? user.getRole() : "student");
        dto.put("welcome_email_sent", Boolean.TRUE.equals(user.getWelcomeEmailSent()));
        dto.put("created_at", user.getCreatedAt());
        dto.put("onboarding_completed", "admin".equalsIgnoreCase(user.getRole()));
        return dto;
    }

    public long getTotalUserCount() {
        return userRepository.count();
    }

    public List<String> getAllUserEmails() {
        return userRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(User::getEmail)
                .filter(Objects::nonNull)
                .toList();
    }
}

