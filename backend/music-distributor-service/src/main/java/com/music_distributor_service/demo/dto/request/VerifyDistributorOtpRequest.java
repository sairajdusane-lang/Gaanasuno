package com.music_distributor_service.demo.dto.request;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;

public record VerifyDistributorOtpRequest(

        @NotNull
        @Positive
        Long registrationId,

        @NotBlank
        @Pattern(regexp = "^[0-9]{6}$")
        String otp

) {}

