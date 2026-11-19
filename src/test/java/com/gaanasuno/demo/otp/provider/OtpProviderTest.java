package com.gaanasuno.demo.otp.provider;

import com.gaanasuno.demo.contract.OtpProvider;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class OtpProviderTest {

    @Test
    void shouldDefineOtpProviderContract() {

        assertTrue(
                OtpProvider.class.isInterface()
        );
    }

    @Test
    void shouldDefineSendOtpMethod() throws Exception {

        assertNotNull(
                OtpProvider.class.getMethod(
                        "sendOtp",
                        String.class
                )
        );
    }

    @Test
    void shouldDefineVerifyOtpMethod() throws Exception {

        assertEquals(
                boolean.class,
                OtpProvider.class.getMethod(
                        "verifyOtp",
                        String.class,
                        String.class
                ).getReturnType()
        );
    }
}


