package com.gaanasuno.demo.otp.provider;
import com.gaanasuno.demo.contract.OtpProvider;
import com.twilio.Twilio;
import com.twilio.rest.verify.v2.service.Verification;
import com.twilio.rest.verify.v2.service.VerificationCheck;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

//@Component
public class TwilioOtpProvider implements OtpProvider {

    private final String verifyServiceSid;

    public TwilioOtpProvider(
            @Value("${twilio.account-sid}") String accountSid,
            @Value("${twilio.auth-token}") String authToken,
            @Value("${twilio.verify-service-sid}") String verifyServiceSid
    ) {
        Twilio.init(accountSid, authToken);
        this.verifyServiceSid = verifyServiceSid;
    }

    @Override
    public void sendOtp(String phoneNumber) {

        Verification.creator(
                verifyServiceSid,
                phoneNumber,
                "sms"
        ).create();
    }

    @Override
    public boolean verifyOtp(String phoneNumber, String otp) {

        VerificationCheck verificationCheck =
                VerificationCheck.creator(verifyServiceSid)
                        .setTo(phoneNumber)
                        .setCode(otp)
                        .create();

        return "approved".equals(verificationCheck.getStatus());
    }
}

