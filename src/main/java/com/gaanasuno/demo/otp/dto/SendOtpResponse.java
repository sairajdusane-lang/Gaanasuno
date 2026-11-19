package com.gaanasuno.demo.otp.dto;

public record SendOtpResponse(
        String message,
        long expiresInSeconds
) {}
