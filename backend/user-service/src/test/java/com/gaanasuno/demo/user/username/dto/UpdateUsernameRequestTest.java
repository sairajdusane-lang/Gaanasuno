package com.gaanasuno.demo.user.username.dto;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class UpdateUsernameRequestTest {

    private static Validator validator;

    @BeforeAll
    static void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @Test
    void shouldAcceptValidUsername() {
        UpdateUsernameRequest request =
                new UpdateUsernameRequest("sairaj_123");

        assertTrue(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRejectBlankUsername() {
        UpdateUsernameRequest request =
                new UpdateUsernameRequest(" ");

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRejectUsernameShorterThanThreeCharacters() {
        UpdateUsernameRequest request =
                new UpdateUsernameRequest("ab");

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRejectUsernameLongerThanThirtyCharacters() {
        UpdateUsernameRequest request =
                new UpdateUsernameRequest("abcdefghijklmnopqrstuvwxyz12345");

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRejectUppercaseUsername() {
        UpdateUsernameRequest request =
                new UpdateUsernameRequest("Sairaj123");

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRejectSpecialCharacters() {
        UpdateUsernameRequest request =
                new UpdateUsernameRequest("sairaj@123");

        assertFalse(validator.validate(request).isEmpty());
    }
}