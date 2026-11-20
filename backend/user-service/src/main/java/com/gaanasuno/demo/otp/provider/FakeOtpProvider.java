
package com.gaanasuno.demo.otp.provider;

import com.gaanasuno.demo.contract.OtpProvider;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.security.SecureRandom;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;


@Profile("local")
@Component
public class FakeOtpProvider implements OtpProvider {

    private static final long OTP_EXPIRY_MILLIS = 5 * 60 * 1000;

    private final Map<String, OtpEntry> otpStorage = new ConcurrentHashMap<>();
    private final SecureRandom secureRandom = new SecureRandom();

    @Override
    public void sendOtp(String phoneNumber) {
        String otp = String.format("%06d", secureRandom.nextInt(1_000_000));

        long expiryTime = System.currentTimeMillis() + OTP_EXPIRY_MILLIS;

        otpStorage.put(phoneNumber, new OtpEntry(otp, expiryTime));

        System.out.println("Fake OTP for " + phoneNumber + ": " + otp);
    }

    @Override
    public boolean verifyOtp(String phoneNumber, String otp) {
        OtpEntry entry = otpStorage.get(phoneNumber);

        if (entry == null) {
            return false;
        }

        if (System.currentTimeMillis() > entry.expiryTime()) {
            otpStorage.remove(phoneNumber);
            return false;
        }

        if (!entry.otp().equals(otp)) {
            return false;
        }

        otpStorage.remove(phoneNumber);
        return true;
    }

    public String getGeneratedOtp(String phoneNumber) {
        OtpEntry entry = otpStorage.get(phoneNumber);
        return entry == null ? null : entry.otp();
    }

    // Testing helper: simulates an expired OTP.
    public void expireOtp(String phoneNumber) {
        OtpEntry entry = otpStorage.get(phoneNumber);

        if (entry != null) {
            otpStorage.put(
                    phoneNumber,
                    new OtpEntry(entry.otp(), 0)
            );
        }
    }

    private record OtpEntry(String otp, long expiryTime) {}
}
