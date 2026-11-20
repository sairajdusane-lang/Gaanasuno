package com.gaanasuno.demo.auth.dto;

import com.gaanasuno.demo.user.dto.UserResponse;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class AuthResponseTest {

    @Test
    void shouldCreateAuthResponse() {

        UserResponse user = new UserResponse(
                1L,
                "+919876543210",
                null,
                "user_a8k29x",
                "USER"
        );

        AuthResponse response = new AuthResponse(
                "access-token",
                "refresh-token",
                "Bearer",
                true,
                user
        );

        assertEquals("access-token", response.accessToken());
        assertEquals("refresh-token", response.refreshToken());
        assertEquals("Bearer", response.tokenType());
        assertTrue(response.isNewUser());
        assertEquals(user, response.user());
    }
}
