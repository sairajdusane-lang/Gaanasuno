package com.gaanasuno.demo.auth.dto;

import com.gaanasuno.demo.user.dto.UserResponse;

public record AuthResponse(
        String accessToken,
        String refreshToken,
        String tokenType,
        boolean isNewUser,
        UserResponse user
) {}
