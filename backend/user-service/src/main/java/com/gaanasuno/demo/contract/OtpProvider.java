package com.gaanasuno.demo.contract;

public interface OtpProvider {
    void sendOtp(String phoneNumber);

    boolean verifyOtp(String phoneNumber, String otp);
}
