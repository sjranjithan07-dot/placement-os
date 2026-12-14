package com.placementos.institutional.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;

@Slf4j
@Service
public class TokenService {

    private final byte[] secretBytes;
    private final ObjectMapper mapper;

    public TokenService(
            @Value("${placement.auth.secret:development-only-change-before-deploying}") String secret,
            ObjectMapper mapper) {
        this.secretBytes = secret.getBytes(StandardCharsets.UTF_8);
        this.mapper = mapper;
    }

    public String issueToken(String userId, String email, String role) {
        long exp = Instant.now().getEpochSecond() + (7 * 24 * 3600); // 7 days
        Map<String, Object> claims = Map.of(
                "sub", userId,
                "email", email != null ? email.toLowerCase() : "",
                "role", role != null ? role : "student",
                "exp", exp
        );

        try {
            byte[] jsonBytes = mapper.writeValueAsBytes(claims);
            String payload = Base64.getUrlEncoder().withoutPadding().encodeToString(jsonBytes);
            String signature = signHex(payload);
            return payload + "." + signature;
        } catch (Exception e) {
            log.error("Failed to generate token", e);
            throw new RuntimeException("Could not generate session token", e);
        }
    }

    private String signHex(String data) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secretBytes, "HmacSHA256"));
        return HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
    }
}

