package com.placementos.institutional.user;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "users", schema = "public")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @Column(name = "id", length = 64, nullable = false)
    private String id;

    @Column(name = "name", length = 255)
    private String name;

    @Column(name = "email", length = 255, unique = true, nullable = false)
    private String email;

    @Column(name = "password_hash", columnDefinition = "TEXT")
    private String passwordHash;

    @Column(name = "password", columnDefinition = "TEXT")
    private String password;

    @Column(name = "role", length = 64)
    private String role;

    @Column(name = "welcome_email_sent")
    private Boolean welcomeEmailSent;

    @Column(name = "created_at", length = 64)
    private String createdAt;

    @Column(name = "last_login_at", length = 64)
    private String lastLoginAt;
}

