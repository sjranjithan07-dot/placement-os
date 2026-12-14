package com.placementos.institutional.security;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import com.placementos.institutional.notifications.WelcomeEmailService;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/auth/google")
public class GoogleAuthController {

    private static final Logger log = LoggerFactory.getLogger(GoogleAuthController.class);

    private final JdbcClient jdbc;
    private final ObjectMapper mapper;
    private final byte[] secret;
    private final String frontendUrl;
    private final String googleClientId;
    private final String googleClientSecret;
    private final String defaultRedirectUri;
    private final HttpClient httpClient;
    private final WelcomeEmailService welcomeEmailService;

    public GoogleAuthController(
            JdbcClient jdbc,
            ObjectMapper mapper,
            WelcomeEmailService welcomeEmailService,
            @Value("${placement.auth.secret}") String appSecret,
            @Value("${placement.frontend-url:http://localhost:5173}") String frontendUrl,
            @Value("${placement.google.client-id:540016314199-llflepipg3vtgbf0uh2miq5ddd09djc1.apps.googleusercontent.com}") String googleClientId,
            @Value("${placement.google.client-secret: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}") String googleClientSecret,
            @Value("${placement.google.redirect-uri:http://localhost:8081/api/auth/google/callback}") String defaultRedirectUri) {
        this.jdbc = jdbc;
        this.mapper = mapper;
        this.welcomeEmailService = welcomeEmailService;
        this.secret = appSecret.getBytes(StandardCharsets.UTF_8);
        this.frontendUrl = frontendUrl.replaceAll("/+$", "");
        this.googleClientId = googleClientId != null ? googleClientId.trim() : "";
        this.googleClientSecret = googleClientSecret != null ? googleClientSecret.trim() : "";
        this.defaultRedirectUri = defaultRedirectUri != null ? defaultRedirectUri.trim() : "http://localhost:8081/api/auth/google/callback";
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    /**
     * Step 1: Initiate Google OAuth 2.0 flow
     */
    @GetMapping
    public void initiateGoogleLogin(
            @RequestParam(value = "redirect_uri", required = false) String customRedirectUri,
            HttpServletRequest request,
            HttpServletResponse response) throws IOException {

        String redirectUri = (customRedirectUri != null && !customRedirectUri.isBlank())
                ? customRedirectUri
                : resolveRedirectUri(request);

        String state = issueOAuthState(redirectUri);

        String authUrl = "https://accounts.google.com/o/oauth2/v2/auth?" +
                "client_id=" + URLEncoder.encode(googleClientId, StandardCharsets.UTF_8) +
                "&redirect_uri=" + URLEncoder.encode(redirectUri, StandardCharsets.UTF_8) +
                "&response_type=code" +
                "&scope=" + URLEncoder.encode("openid email profile", StandardCharsets.UTF_8) +
                "&state=" + URLEncoder.encode(state, StandardCharsets.UTF_8) +
                "&prompt=select_account";

        log.info("Redirecting candidate to Google OAuth with redirect_uri={}", redirectUri);
        response.sendRedirect(authUrl);
    }

    /**
     * Step 2: Handle Google OAuth 2.0 callback
     */
    @GetMapping("/callback")
    public void handleGoogleCallback(
            @RequestParam(value = "code", required = false) String code,
            @RequestParam(value = "state", required = false) String state,
            @RequestParam(value = "error", required = false) String error,
            HttpServletRequest request,
            HttpServletResponse response) throws IOException {

        if (error != null && !error.isBlank()) {
            log.warn("Google OAuth callback received error: {}", error);
            response.sendRedirect(frontendUrl + "/login?error=" + URLEncoder.encode("Google sign-in was cancelled or denied: " + error, StandardCharsets.UTF_8));
            return;
        }

        if (code == null || code.isBlank()) {
            response.sendRedirect(frontendUrl + "/login?error=" + URLEncoder.encode("Google OAuth did not return an authorization code.", StandardCharsets.UTF_8));
            return;
        }

        String verifiedRedirectUri = verifyOAuthState(state);
        if (verifiedRedirectUri == null) {
            verifiedRedirectUri = resolveRedirectUri(request);
        }

        try {
            // Exchange code for Google Access Token
            String tokenRequestBody = "code=" + URLEncoder.encode(code, StandardCharsets.UTF_8) +
                    "&client_id=" + URLEncoder.encode(googleClientId, StandardCharsets.UTF_8) +
                    "&client_secret=" + URLEncoder.encode(googleClientSecret, StandardCharsets.UTF_8) +
                    "&redirect_uri=" + URLEncoder.encode(verifiedRedirectUri, StandardCharsets.UTF_8) +
                    "&grant_type=authorization_code";

            HttpRequest tokenReq = HttpRequest.newBuilder()
                    .uri(URI.create("https://oauth2.googleapis.com/token"))
                    .header("Content-Type", "application/x-www-form-urlencoded")
                    .POST(HttpRequest.BodyPublishers.ofString(tokenRequestBody))
                    .timeout(Duration.ofSeconds(15))
                    .build();

            HttpResponse<String> tokenRes = httpClient.send(tokenReq, HttpResponse.BodyHandlers.ofString());
            if (tokenRes.statusCode() < 200 || tokenRes.statusCode() >= 300) {
                log.error("Google token exchange failed HTTP {}: {}", tokenRes.statusCode(), tokenRes.body());
                response.sendRedirect(frontendUrl + "/login?error=" + URLEncoder.encode("Google token exchange failed. Please verify redirect URI configuration.", StandardCharsets.UTF_8));
                return;
            }

            JsonNode tokenJson = mapper.readTree(tokenRes.body());
            String accessToken = tokenJson.path("access_token").asText();
            if (accessToken == null || accessToken.isBlank()) {
                response.sendRedirect(frontendUrl + "/login?error=" + URLEncoder.encode("Google did not return an access token.", StandardCharsets.UTF_8));
                return;
            }

            // Fetch Google User Profile
            HttpRequest userInfoReq = HttpRequest.newBuilder()
                    .uri(URI.create("https://openidconnect.googleapis.com/v1/userinfo"))
                    .header("Authorization", "Bearer " + accessToken)
                    .GET()
                    .timeout(Duration.ofSeconds(15))
                    .build();

            HttpResponse<String> userInfoRes = httpClient.send(userInfoReq, HttpResponse.BodyHandlers.ofString());
            if (userInfoRes.statusCode() < 200 || userInfoRes.statusCode() >= 300) {
                log.error("Google userinfo fetch failed HTTP {}: {}", userInfoRes.statusCode(), userInfoRes.body());
                response.sendRedirect(frontendUrl + "/login?error=" + URLEncoder.encode("Failed to retrieve Google candidate profile.", StandardCharsets.UTF_8));
                return;
            }

            JsonNode identity = mapper.readTree(userInfoRes.body());
            String email = identity.path("email").asText("").trim().toLowerCase(Locale.ROOT);
            if (email.isBlank()) {
                response.sendRedirect(frontendUrl + "/login?error=" + URLEncoder.encode("Google did not provide an email address.", StandardCharsets.UTF_8));
                return;
            }

            String name = identity.path("name").asText("").trim();
            if (name.isBlank()) {
                name = email.split("@")[0];
            }

            // Provision or load user in PostgreSQL
            String userId = provisionOrUpdateGoogleUser(email, name);

            // Generate PlacementOS 2-part HMAC token
            String placementToken = issueToken(userId, email, name);

            log.info("Google authentication successful in Spring Boot for user={} (id={})", email, userId);
            response.sendRedirect(frontendUrl + "/auth/google/callback?token=" + URLEncoder.encode(placementToken, StandardCharsets.UTF_8));

        } catch (Exception e) {
            log.error("Error during Google OAuth callback processing: {}", e.getMessage(), e);
            response.sendRedirect(frontendUrl + "/login?error=" + URLEncoder.encode("Authentication error: " + e.getMessage(), StandardCharsets.UTF_8));
        }
    }

    /**
     * Step 3: Direct JSON Google authentication endpoint (for Google One Tap / In-page credentials)
     */
    @PostMapping
    public ResponseEntity<Map<String, Object>> authenticateWithGooglePayload(
            @RequestBody Map<String, Object> body) {
        try {
            String credential = (String) body.get("credential");
            String email = null;
            String name = null;

            if (credential != null && !credential.isBlank()) {
                HttpRequest tokenInfoReq = HttpRequest.newBuilder()
                        .uri(URI.create("https://oauth2.googleapis.com/tokeninfo?id_token=" + credential))
                        .GET()
                        .timeout(Duration.ofSeconds(10))
                        .build();

                HttpResponse<String> tokenInfoRes = httpClient.send(tokenInfoReq, HttpResponse.BodyHandlers.ofString());
                if (tokenInfoRes.statusCode() == 200) {
                    JsonNode node = mapper.readTree(tokenInfoRes.body());
                    email = node.path("email").asText("").trim().toLowerCase(Locale.ROOT);
                    name = node.path("name").asText("").trim();
                }
            }

            if (email == null || email.isBlank()) {
                return ResponseEntity.status(401).body(Map.of("error", "Invalid or missing Google credentials"));
            }

            if (name == null || name.isBlank()) {
                name = email.split("@")[0];
            }

            String userId = provisionOrUpdateGoogleUser(email, name);
            String token = issueToken(userId, email, name);

            Map<String, Object> userMap = Map.of(
                    "id", userId,
                    "email", email,
                    "name", name,
                    "role", "student"
            );

            return ResponseEntity.ok(Map.of(
                    "data", Map.of("user", userMap, "token", token),
                    "status", 200
            ));

        } catch (Exception e) {
            log.error("Error in direct Google authentication: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Step 4: Instant One-Click Google Demo Login (for offline or local dev testing)
     */
    @RequestMapping(value = "/demo", method = {RequestMethod.GET, RequestMethod.POST})
    public void demoGoogleLogin(
            @RequestParam(value = "email", defaultValue = "s.j.ranjithan.07@gmail.com") String email,
            @RequestParam(value = "name", defaultValue = "Ranjithan S J") String name,
            HttpServletRequest request,
            HttpServletResponse response) throws IOException {

        String targetFrontend = resolveFrontendUrl(request);
        try {
            String cleanEmail = email.toLowerCase(Locale.ROOT).trim();
            String cleanName = name.trim();
            String userId = provisionOrUpdateGoogleUser(cleanEmail, cleanName);
            String token = issueToken(userId, cleanEmail, cleanName);
            log.info("Demo Google login executed in Spring Boot for {}", cleanEmail);
            response.sendRedirect(targetFrontend + "/auth/google/callback?token=" + URLEncoder.encode(token, StandardCharsets.UTF_8));
        } catch (Exception e) {
            log.error("Demo Google login failed: {}", e.getMessage(), e);
            response.sendRedirect(targetFrontend + "/login?error=" + URLEncoder.encode("Demo login failed: " + e.getMessage(), StandardCharsets.UTF_8));
        }
    }

    private String resolveFrontendUrl(HttpServletRequest request) {
        String referer = request.getHeader("Referer");
        if (referer != null && (referer.startsWith("http://127.0.0.1:5173") || referer.startsWith("http://localhost:5173"))) {
            return referer.startsWith("http://127.0.0.1:5173") ? "http://127.0.0.1:5173" : "http://localhost:5173";
        }
        String forwardedHost = request.getHeader("X-Forwarded-Host");
        if (forwardedHost != null && forwardedHost.contains("127.0.0.1")) {
            return "http://127.0.0.1:5173";
        }
        return frontendUrl;
    }

    private String provisionOrUpdateGoogleUser(String email, String name) {
        String now = Instant.now().toString();

        var existingList = jdbc.sql("SELECT id, name, email FROM public.users WHERE LOWER(email) = ?")
                .param(email)
                .query((rs, rowNum) -> rs.getString("id"))
                .list();

        String userId;
        if (existingList.isEmpty()) {
            userId = UUID.randomUUID().toString();
            jdbc.sql("INSERT INTO public.users (id, name, email, role, password_hash, created_at, last_login_at) " +
                            "VALUES (?, ?, ?, 'student', 'oauth:google', ?, ?) ON CONFLICT (id) DO NOTHING")
                    .params(userId, name, email, now, now)
                    .update();

            DefaultProfile initialProfile = new DefaultProfile(
                    userId, name, email, "Software Engineer", List.of(), "pro", false);

            try {
                jdbc.sql("INSERT INTO public.profiles (user_id, payload) VALUES (?, ?) ON CONFLICT (user_id) DO NOTHING")
                        .params(userId, mapper.writeValueAsString(initialProfile))
                        .update();
            } catch (Exception ex) {
                log.warn("Profile creation exception for {}: {}", userId, ex.getMessage());
            }
        } else {
            userId = existingList.getFirst();
            jdbc.sql("UPDATE public.users SET last_login_at = ? WHERE id = ?")
                    .params(now, userId)
                    .update();
        }

        try {
            jdbc.sql("INSERT INTO public.user_logins (id, user_id, email, logged_in_at) VALUES (?, ?, ?, ?)")
                    .params(UUID.randomUUID().toString(), userId, email, now)
                    .update();
        } catch (Exception ex) {
            log.debug("user_logins record skip: {}", ex.getMessage());
        }

        try {
            welcomeEmailService.sendWelcomeEmail(userId, name, email);
        } catch (Exception ex) {
            log.warn("Non-blocking welcome email delivery skipped: {}", ex.getMessage());
        }

        return userId;
    }

    public String issueToken(String userId) throws Exception {
        return issueToken(userId, null, null);
    }

    public String issueToken(String userId, String email, String name) throws Exception {
        long exp = Instant.now().getEpochSecond() + 604800; // 7 days validity
        Map<String, Object> claims = new LinkedHashMap<>();
        claims.put("sub", userId);
        if (email != null && !email.isBlank()) {
            claims.put("email", email.toLowerCase(Locale.ROOT).trim());
        }
        if (name != null && !name.isBlank()) {
            claims.put("name", name.trim());
        }
        claims.put("exp", exp);
        String claimsJson = mapper.writeValueAsString(claims);
        String payload = Base64.getUrlEncoder().withoutPadding().encodeToString(claimsJson.getBytes(StandardCharsets.UTF_8));

        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret, "HmacSHA256"));
        String signature = HexFormat.of().formatHex(mac.doFinal(payload.getBytes(StandardCharsets.US_ASCII)));

        return payload + "." + signature;
    }

    private String issueOAuthState(String redirectUri) {
        try {
            long exp = Instant.now().getEpochSecond() + 600; // 10 minutes
            String stateJson = mapper.writeValueAsString(Map.of(
                    "redirect_uri", redirectUri,
                    "nonce", UUID.randomUUID().toString(),
                    "exp", exp
            ));
            String payload = Base64.getUrlEncoder().withoutPadding().encodeToString(stateJson.getBytes(StandardCharsets.UTF_8));
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret, "HmacSHA256"));
            String signature = HexFormat.of().formatHex(mac.doFinal(payload.getBytes(StandardCharsets.US_ASCII)));
            return payload + "." + signature;
        } catch (Exception e) {
            return UUID.randomUUID().toString();
        }
    }

    private String verifyOAuthState(String state) {
        if (state == null || !state.contains(".")) {
            return null;
        }
        try {
            String[] parts = state.split("\\.", 2);
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret, "HmacSHA256"));
            String expected = HexFormat.of().formatHex(mac.doFinal(parts[0].getBytes(StandardCharsets.US_ASCII)));
            if (!MessageDigest.isEqual(expected.getBytes(StandardCharsets.US_ASCII), parts[1].getBytes(StandardCharsets.US_ASCII))) {
                return null;
            }
            byte[] decoded = Base64.getUrlDecoder().decode(parts[0] + "=".repeat((4 - parts[0].length() % 4) % 4));
            JsonNode claims = mapper.readTree(decoded);
            if (claims.path("exp").asLong(0) < Instant.now().getEpochSecond()) {
                return null;
            }
            return claims.path("redirect_uri").asText(null);
        } catch (Exception e) {
            return null;
        }
    }

    private String resolveRedirectUri(HttpServletRequest request) {
        if (defaultRedirectUri != null && !defaultRedirectUri.isBlank()) {
            return defaultRedirectUri;
        }
        String scheme = request.getScheme();
        String serverName = request.getServerName();
        int serverPort = request.getServerPort();
        boolean isDefaultPort = ("http".equals(scheme) && serverPort == 80) || ("https".equals(scheme) && serverPort == 443);
        String portPart = isDefaultPort ? "" : ":" + serverPort;
        return scheme + "://" + serverName + portPart + "/api/auth/google/callback";
    }

    private record DefaultProfile(String id, String name, String email, String targetRole, List<String> targetCompanies, String plan, boolean onboarding_completed) {}
}
