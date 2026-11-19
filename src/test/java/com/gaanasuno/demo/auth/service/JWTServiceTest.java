package com.gaanasuno.demo.auth.service;

import com.gaanasuno.demo.security.service.JWTService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Base64;

import static org.junit.jupiter.api.Assertions.*;

class JWTServiceTest {

    private JWTService jwtService;

    @BeforeEach
    void setUp() {
        String secret = Base64.getEncoder().encodeToString(
                "my-super-secret-key-for-gaanasuno-256".getBytes()
        );

        jwtService = new JWTService(secret, 3600000);
    }

    @Test
    void shouldGenerateTokenWithUserId() {
        String token = jwtService.generateToken(1L, "USER");

        assertNotNull(token);
        assertFalse(token.isBlank());
    }

    @Test
    void shouldExtractUserIdFromToken() {
        String token = jwtService.generateToken(1L, "USER");

        assertEquals(1L, jwtService.extractUserId(token));
    }

    @Test
    void shouldValidateGeneratedToken() {
        String token = jwtService.generateToken(1L, "USER");

        assertTrue(jwtService.isTokenValid(token));
    }

    @Test
    void shouldRejectInvalidToken() {
        assertFalse(jwtService.isTokenValid("invalid-token"));
    }

    @Test
    void shouldExtractUserRoleFromToken() {
        String token = jwtService.generateToken(1L, "USER");

        assertEquals("USER", jwtService.extractRole(token));
    }
}



