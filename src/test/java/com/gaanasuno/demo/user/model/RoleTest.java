package com.gaanasuno.demo.user.model;

import com.gaanasuno.demo.enums.Role;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class RoleTest {

    @Test
    void shouldContainUserAndAdminRoles() {

        assertNotNull(Role.valueOf("USER"));
        assertNotNull(Role.valueOf("ADMIN"));
    }

    @Test
    void shouldContainExactlyTwoRoles() {

        assertEquals(2, Role.values().length);
    }
}

