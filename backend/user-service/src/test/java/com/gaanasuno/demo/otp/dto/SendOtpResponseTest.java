package com.gaanasuno.demo.otp.dto;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class SendOtpResponseTest {

    @Test
    void shouldCreateResponseWithMessageAndExpiry() {

        SendOtpResponse response =
                new SendOtpResponse("OTP sent successfully", 300);

        assertEquals("OTP sent successfully", response.message());
        assertEquals(300, response.expiresInSeconds());
    }
}

