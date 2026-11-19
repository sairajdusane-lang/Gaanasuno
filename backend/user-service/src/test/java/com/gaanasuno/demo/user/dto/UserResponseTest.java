package com.gaanasuno.demo.user.dto;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class UserResponseTest {

    @Test
    void shouldCreateUserResponse() {

        UserResponse response = new UserResponse(
                1L,
                "+919876543210",
                null,
                "USER"
        );

        assertEquals(1L, response.id());
        assertEquals("+919876543210", response.phoneNumber());
        assertNull(response.name());
        assertEquals("USER", response.role());
    }
}
