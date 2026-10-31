package com.placementos.institutional.notifications;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExamRecoveryEmailRequest {
    @NotBlank(message = "userId must not be blank")
    private String userId;

    private String userName;

    @NotBlank(message = "userEmail must not be blank")
    @Email(message = "userEmail must be a valid email address")
    private String userEmail;

    private String targetCompany;

    private String targetRole;

    private String retestDate;

    private List<String> weakTopics;

    private Double score;
}
