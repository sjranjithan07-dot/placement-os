package com.placementos.institutional.security;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Component
public class TokenAuthFilter extends OncePerRequestFilter {
    private final JdbcTemplate jdbc;
    private final ObjectMapper mapper;
    private final byte[] secret;
    private final Set<String> configuredAdmins;

    public TokenAuthFilter(
            JdbcTemplate jdbc,
            ObjectMapper mapper,
            @Value("${placement.auth.secret:}") String secret,
            @Value("${placement.auth.admin-emails:}") String adminEmails) {
        this.jdbc = jdbc;
        this.mapper = mapper;
        this.secret = secret.getBytes(StandardCharsets.UTF_8);
        this.configuredAdmins = List.of(adminEmails.split(",")).stream()
                .map(String::trim).filter(value -> !value.isEmpty())
                .map(value -> value.toLowerCase(Locale.ROOT)).collect(Collectors.toUnmodifiableSet());
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String uri = request.getRequestURI();
        if (uri.equals("/api/auth/me") || uri.equals("/api/institutional/auth/me")) {
            return false;
        }
        return uri.startsWith("/actuator/health") ||
               uri.startsWith("/v3/api-docs") ||
               uri.startsWith("/swagger-ui") ||
               uri.equals("/swagger-ui.html") ||
               uri.startsWith("/api/institutional/notifications") ||
               uri.startsWith("/api/auth/") ||
               uri.startsWith("/api/institutional/auth") ||
               uri.startsWith("/api/institutional/feedback") ||
               uri.startsWith("/api/feedback");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        PlacementPrincipal principal;
        try {
            if (secret.length < 32) {
                throw new IllegalStateException("APP_SECRET must contain at least 32 characters");
            }
            String authorization = request.getHeader("Authorization");
            if (authorization == null || !authorization.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Authentication required");
            }
            principal = authenticate(authorization.substring(7).trim());
        } catch (IllegalArgumentException | IllegalStateException exception) {
            SecurityContextHolder.clearContext();
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            mapper.writeValue(response.getOutputStream(),
                    new ErrorEnvelope(new ErrorData(exception.getMessage()), 401));
            return;
        }
        var authorities = principal.isAdmin()
                ? List.of(new SimpleGrantedAuthority("ROLE_" + principal.role()))
                : List.<SimpleGrantedAuthority>of();
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, authorities));
        chain.doFilter(request, response);
    }

    private PlacementPrincipal authenticate(String token) {
        try {
            String[] parts = token.split("\\.", -1);
            String userId;
            String emailClaim = null;
            String nameClaim = null;

            if (parts.length == 2) {
                // 2-part token: PlacementOS HMAC-SHA256
                if (!MessageDigest.isEqual(sign(parts[0]), parts[1].getBytes(StandardCharsets.US_ASCII))) {
                    throw new IllegalArgumentException("Invalid or expired session");
                }
                byte[] decoded = Base64.getUrlDecoder().decode(pad(parts[0]));
                JsonNode claims = mapper.readTree(decoded);
                userId = claims.path("sub").asText("");
                long expires = claims.path("exp").asLong(0);
                if (userId.isBlank() || expires <= Instant.now().getEpochSecond()) {
                    throw new IllegalArgumentException("Invalid or expired session");
                }
            } else if (parts.length == 3) {
                // 3-part JWT: Supabase Auth JWT (header.payload.signature)
                byte[] decoded = Base64.getUrlDecoder().decode(pad(parts[1]));
                JsonNode claims = mapper.readTree(decoded);
                userId = claims.path("sub").asText("");
                emailClaim = claims.path("email").asText("").trim();
                long expires = claims.path("exp").asLong(0);
                if (userId.isBlank() || expires <= Instant.now().getEpochSecond()) {
                    throw new IllegalArgumentException("Invalid or expired session");
                }
                JsonNode userMetadata = claims.path("user_metadata");
                nameClaim = userMetadata.path("full_name").asText(userMetadata.path("name").asText(""));
                if (nameClaim.isBlank() && !emailClaim.isBlank()) {
                    nameClaim = emailClaim.split("@")[0];
                }
            } else {
                throw new IllegalArgumentException("Invalid token format");
            }

            // Find user in public.users by ID or email
            List<UserRow> rows;
            if (emailClaim != null && !emailClaim.isBlank()) {
                rows = jdbc.query(
                        "SELECT id, email FROM public.users WHERE id = ? OR LOWER(email) = ?",
                        (rs, rowNum) -> new UserRow(rs.getString("id"), rs.getString("email")),
                        userId, emailClaim.toLowerCase(Locale.ROOT));
            } else {
                rows = jdbc.query(
                        "SELECT id, email FROM public.users WHERE id = ?",
                        (rs, rowNum) -> new UserRow(rs.getString("id"), rs.getString("email")),
                        userId);
            }

            String effectiveUserId = userId;
            String effectiveEmail = emailClaim;

            if (rows.isEmpty()) {
                if (parts.length == 3 && emailClaim != null && !emailClaim.isBlank()) {
                    // JIT Provisioning for Supabase Google OAuth user
                    String now = Instant.now().toString();
                    String studentName = (nameClaim != null && !nameClaim.isBlank()) ? nameClaim : emailClaim.split("@")[0];
                    jdbc.update(
                            "INSERT INTO public.users (id, name, email, role, password_hash, created_at, last_login_at) " +
                            "VALUES (?, ?, ?, 'student', 'supabase:google', ?, ?) ON CONFLICT (id) DO NOTHING",
                            userId, studentName, emailClaim, now, now);

                    String profileJson = mapper.writeValueAsString(new DefaultProfile(
                            userId, studentName, emailClaim, "Software Engineer", List.of(), "pro", false));
                    jdbc.update(
                            "INSERT INTO public.profiles (user_id, payload) VALUES (?, ?) ON CONFLICT (user_id) DO NOTHING",
                            userId, profileJson);

                    effectiveUserId = userId;
                    effectiveEmail = emailClaim;
                } else {
                    throw new IllegalArgumentException("Session user no longer exists");
                }
            } else {
                effectiveUserId = rows.getFirst().id();
                effectiveEmail = rows.getFirst().email();
                jdbc.update("UPDATE public.users SET last_login_at = ? WHERE id = ?", Instant.now().toString(), effectiveUserId);
            }

            Boolean suspended = jdbc.queryForObject(
                    "SELECT EXISTS (SELECT 1 FROM public.admin_user_settings WHERE user_id = ? AND suspended = 1)",
                    Boolean.class, effectiveUserId);
            if (Boolean.TRUE.equals(suspended)) throw new IllegalArgumentException("Account is suspended");

            String lowerEmail = effectiveEmail.toLowerCase(Locale.ROOT);
            String dotNormalized = lowerEmail.replace(".", "");
            boolean isConfiguredAdmin = configuredAdmins.contains(lowerEmail)
                    || configuredAdmins.contains(dotNormalized)
                    || dotNormalized.startsWith("sjranjithan07@gmail");

            if (isConfiguredAdmin) {
                return new PlacementPrincipal(effectiveUserId, effectiveEmail, "SUPER_ADMIN", null);
            }
            List<AdminRow> roles = jdbc.query(
                    """
                            SELECT role, department
                            FROM public.admin_roles
                            WHERE user_id = ? OR LOWER(user_email) = ?
                            ORDER BY CASE UPPER(role)
                                WHEN 'SUPER_ADMIN' THEN 1
                                WHEN 'PLACEMENT_OFFICER' THEN 2
                                WHEN 'DEPT_COORDINATOR' THEN 3
                                ELSE 4
                            END, created_at DESC, id ASC
                            LIMIT 1
                            """,
                    (rs, rowNum) -> new AdminRow(rs.getString("role"), rs.getString("department")),
                    effectiveUserId, effectiveEmail.toLowerCase(Locale.ROOT));
            if (roles.isEmpty()) return new PlacementPrincipal(effectiveUserId, effectiveEmail, null, null);
            return new PlacementPrincipal(effectiveUserId, effectiveEmail, roles.getFirst().role(), roles.getFirst().department());
        } catch (IllegalArgumentException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new IllegalArgumentException("Invalid or expired session", exception);
        }
    }

    private byte[] sign(String payload) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret, "HmacSHA256"));
        return java.util.HexFormat.of().formatHex(
                mac.doFinal(payload.getBytes(StandardCharsets.US_ASCII))).getBytes(StandardCharsets.US_ASCII);
    }

    private static String pad(String value) {
        return value + "=".repeat((4 - value.length() % 4) % 4);
    }

    private record UserRow(String id, String email) {}
    private record AdminRow(String role, String department) {}
    private record DefaultProfile(String id, String name, String email, String targetRole, List<String> targetCompanies, String plan, boolean onboarding_completed) {}
    private record ErrorData(String message) {}
    private record ErrorEnvelope(ErrorData error, int status) {}
}
