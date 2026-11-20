package com.gaanasuno.demo.user.username.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateUsernameRequest(

        @NotBlank(message = "Username is required")
        @Size(min = 3, max = 30, message = "Username must be between 3 and 30 characters")
        @Pattern(
                regexp = "^[a-z0-9_]+$",
                message = "Username can only contain lowercase letters, numbers and underscores"
        )
        String username

) {}