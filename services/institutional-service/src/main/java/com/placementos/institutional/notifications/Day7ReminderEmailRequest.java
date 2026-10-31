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
public class Day7ReminderEmailRequest {
    @NotBlank(message = "userId must not be blank")
    private String userId;

    private String userName;

    @NotBlank(message = "userEmail must not be blank")
    @Email(message = "userEmail must be a valid email address")
    private String userEmail;

    private String targetCompany;

    private String retestDate;
}
