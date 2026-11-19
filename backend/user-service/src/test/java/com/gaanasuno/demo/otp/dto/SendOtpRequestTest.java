package com.gaanasuno.demo.otp.dto;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class SendOtpRequestTest {

    private Validator validator;

    @BeforeEach
    void setUp() {
        validator = Validation.buildDefaultValidatorFactory()
                .getValidator();
    }

    @Test
    void shouldAcceptValidInternationalPhoneNumber() {

        SendOtpRequest request =
                new SendOtpRequest("+919876543210");

        var violations = validator.validate(request);

        assertTrue(violations.isEmpty());
    }

    @Test
    void shouldRejectPhoneNumberWithoutCountryCode() {

        SendOtpRequest request =
                new SendOtpRequest("9876543210");

        var violations = validator.validate(request);

        assertFalse(violations.isEmpty());
    }

    @Test
    void shouldRejectBlankPhoneNumber() {

        SendOtpRequest request =
                new SendOtpRequest("");

        var violations = validator.validate(request);

        assertFalse(violations.isEmpty());
    }
}

