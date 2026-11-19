package com.gaanasuno.demo.otp.dto;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class VerifyOtpRequestTest {

    private Validator validator;

    @BeforeEach
    void setUp() {
        validator = Validation.buildDefaultValidatorFactory()
                .getValidator();
    }

    @Test
    void shouldAcceptValidPhoneNumberAndOtp() {

        VerifyOtpRequest request =
                new VerifyOtpRequest("+919876543210", "123456");

        var violations = validator.validate(request);

        assertTrue(violations.isEmpty());
    }

    @Test
    void shouldRejectInvalidPhoneNumber() {

        VerifyOtpRequest request =
                new VerifyOtpRequest("9876543210", "123456");

        var violations = validator.validate(request);

        assertFalse(violations.isEmpty());
    }

    @Test
    void shouldRejectOtpWithLessThanSixDigits() {

        VerifyOtpRequest request =
                new VerifyOtpRequest("+919876543210", "12345");

        var violations = validator.validate(request);

        assertFalse(violations.isEmpty());
    }

    @Test
    void shouldRejectOtpContainingLetters() {

        VerifyOtpRequest request =
                new VerifyOtpRequest("+919876543210", "12AB56");

        var violations = validator.validate(request);

        assertFalse(violations.isEmpty());
    }

    @Test
    void shouldRejectBlankOtp() {

        VerifyOtpRequest request =
                new VerifyOtpRequest("+919876543210", "");

        var violations = validator.validate(request);

        assertFalse(violations.isEmpty());
    }
}

