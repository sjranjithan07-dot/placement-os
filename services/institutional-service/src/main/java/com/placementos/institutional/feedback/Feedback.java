package com.placementos.institutional.feedback;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "feedback", schema = "public")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Feedback {

    @Id
    @Column(name = "id", length = 64, nullable = false)
    private String id;

    @Column(name = "user_id", length = 64)
    private String userId;

    @Column(name = "email", length = 255, nullable = false)
    private String email;

    @Column(name = "feedback_message", columnDefinition = "TEXT", nullable = false)
    private String feedbackMessage;

    @Column(name = "created_at", length = 64, nullable = false)
    private String createdAt;
}

