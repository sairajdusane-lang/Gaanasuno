package com.gaanasuno.demo.user.model;

import com.gaanasuno.demo.enums.Role;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class UserTest {

    @Test
    void shouldCreateUserWithPhoneNumberAndDefaultRole() {

        User user = new User("+919876543210");

        assertEquals("+919876543210", user.getPhoneNumber());
        assertEquals(Role.USER, user.getRole());
        assertNull(user.getName());
        assertNull(user.getEmail());
    }

    @Test
    void shouldAllowUpdatingUserDetails() {

        User user = new User("+919876543210");

        user.setName("Sairaj");
        user.setEmail("sairaj@example.com");

        assertEquals("Sairaj", user.getName());
        assertEquals("sairaj@example.com", user.getEmail());
    }

    @Test
    void shouldAllowChangingUserRole() {

        User user = new User("+919876543210");

        user.setRole(Role.ADMIN);

        assertEquals(Role.ADMIN, user.getRole());
    }
}

