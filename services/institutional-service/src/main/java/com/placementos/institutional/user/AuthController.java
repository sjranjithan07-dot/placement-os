package com.placementos.institutional.user;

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
@Tag(name = "Authentication", description = "User registration, login, and profile retrieval")
public class AuthController {

    private final UserService userService;
    private final UserRepository userRepository;

    @PostMapping({"/api/institutional/auth/register", "/api/auth/register"})
    @Operation(summary = "Register User", description = "Registers a new user and sends welcome email")
    public ResponseEntity<?> register(@RequestBody Map<String, String> payload) {
        String name = payload.get("name");
        String email = payload.get("email");
        String password = payload.get("password");

        try {
            Map<String, Object> result = userService.register(name, email, password);
            return ResponseEntity.status(HttpStatus.CREATED).body(result);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of(
                    "status", 400,
                    "detail", e.getMessage(),
                    "message", e.getMessage()
            ));
        } catch (Exception e) {
            log.error("Registration error", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "status", 500,
                    "detail", "Registration failed. Please try again.",
                    "message", "Registration failed. Please try again."
            ));
        }
    }

    @PostMapping({"/api/institutional/auth/login", "/api/auth/login"})
    @Operation(summary = "Login User", description = "Authenticates user and returns session token without resending welcome email")
    public ResponseEntity<?> login(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");
        String password = payload.get("password");

        try {
            Map<String, Object> result = userService.login(email, password);
            return ResponseEntity.ok(result);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of(
                    "status", 401,
                    "detail", e.getMessage(),
                    "message", e.getMessage()
            ));
        } catch (Exception e) {
            log.error("Login error", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "status", 500,
                    "detail", "Login failed. Please check credentials.",
                    "message", "Login failed. Please check credentials."
            ));
        }
    }

    @GetMapping({"/api/institutional/auth/me", "/api/auth/me"})
    @Operation(summary = "Current User Profile", description = "Retrieves verified session details of the authenticated caller")
    public ResponseEntity<?> me(@AuthenticationPrincipal PlacementPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of(
                    "status", 401,
                    "detail", "Not authenticated"
            ));
        }

        return userRepository.findById(principal.userId())
                .map(u -> ResponseEntity.ok(Map.of(
                        "data", userService.toUserDto(u),
                        "user", userService.toUserDto(u)
                )))
                .orElseGet(() -> ResponseEntity.ok(Map.of(
                        "data", Map.of(
                                "id", principal.userId(),
                                "email", principal.email(),
                                "name", principal.email() != null ? principal.email().split("@")[0] : "User",
                                "role", principal.role()
                        )
                )));
    }
}

