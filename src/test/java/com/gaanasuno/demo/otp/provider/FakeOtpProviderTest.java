package com.gaanasuno.demo.otp.provider;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class FakeOtpProviderTest {

    @Test
    void shouldGenerateAndStoreOtpWhenRequested() {
        FakeOtpProvider provider = new FakeOtpProvider();

        provider.sendOtp("+919876543210");

        String otp = provider.getGeneratedOtp("+919876543210");

        assertNotNull(otp);
        assertEquals(6, otp.length());
        assertTrue(otp.matches("\\d{6}"));
    }

    @Test
    void shouldVerifyCorrectOtp() {
        FakeOtpProvider provider = new FakeOtpProvider();

        provider.sendOtp("+919876543210");

        String otp = provider.getGeneratedOtp("+919876543210");

        assertTrue(provider.verifyOtp("+919876543210", otp));
    }

    @Test
    void shouldRejectIncorrectOtp() {
        FakeOtpProvider provider = new FakeOtpProvider();

        provider.sendOtp("+919876543210");

        assertFalse(provider.verifyOtp("+919876543210", "000000"));
    }

    @Test
    void shouldRejectOtpForUnknownPhoneNumber() {
        FakeOtpProvider provider = new FakeOtpProvider();

        assertFalse(provider.verifyOtp("+919876543210", "123456"));
    }


    @Test
    void shouldRejectOtpAfterExpiration() {
        FakeOtpProvider provider = new FakeOtpProvider();

        provider.sendOtp("+919876543210");

        String otp = provider.getGeneratedOtp("+919876543210");

        // We'll add controllable time in the implementation.
        provider.expireOtp("+919876543210");

        assertFalse(provider.verifyOtp("+919876543210", otp));
    }


    @Test
    void shouldNotVerifyOtpForAnotherPhoneNumber() {
        FakeOtpProvider provider = new FakeOtpProvider();

        provider.sendOtp("+919876543210");

        String otp = provider.getGeneratedOtp("+919876543210");

        assertFalse(
                provider.verifyOtp("+919876543211", otp)
        );
    }


}

