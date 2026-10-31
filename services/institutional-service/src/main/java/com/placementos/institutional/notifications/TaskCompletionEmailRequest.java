package com.placementos.institutional.notifications;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaskCompletionEmailRequest {

    @NotBlank(message = "User ID must not be blank")
    private String userId;

    private String userName;

    @NotBlank(message = "User email must not be blank")
    @Email(message = "Invalid email format")
    private String userEmail;

    private String targetCompany;

    private String targetRole;

    private String assessmentTitle;

    private Double score;

    private String status;
}
