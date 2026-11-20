
package com.gaanasuno.demo.auth.service;

import com.gaanasuno.demo.auth.dto.AuthResponse;
import com.gaanasuno.demo.contract.OtpProvider;
import com.gaanasuno.demo.otp.dto.SendOtpResponse;
import com.gaanasuno.demo.user.dto.UserResponse;
import com.gaanasuno.demo.user.model.User;
import com.gaanasuno.demo.user.repository.UserRepository;
import com.gaanasuno.demo.security.service.JWTService;
import com.gaanasuno.demo.user.username.service.UsernameGeneratorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private static final long OTP_EXPIRY_SECONDS = 300;

    private final OtpProvider otpProvider;
    private final UserRepository userRepository;
    private final JWTService jwtService;
    private final UsernameGeneratorService usernameGeneratorService;

    @Autowired
    public AuthService(
            OtpProvider otpProvider,
            UserRepository userRepository,
            JWTService jwtService, UsernameGeneratorService usernameGeneratorService
    ) {
        this.otpProvider = otpProvider;
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.usernameGeneratorService = usernameGeneratorService;
    }

    public SendOtpResponse sendOtp(String phoneNumber) {
        otpProvider.sendOtp(phoneNumber);

        return new SendOtpResponse(
                "OTP sent successfully",
                OTP_EXPIRY_SECONDS
        );
    }

    public boolean verifyOtp(String phoneNumber, String otp) {
        return otpProvider.verifyOtp(phoneNumber, otp);
    }

    public User verifyAndGetUser(String phoneNumber, String otp) {
        if (!otpProvider.verifyOtp(phoneNumber, otp)) {
            throw new IllegalArgumentException("Invalid or expired OTP");
        }

        return userRepository.findByPhoneNumber(phoneNumber)
                .orElseGet(() -> createNewUser(phoneNumber));
    }

    public UserResponse verifyAndGetUserResponse(
            String phoneNumber,
            String otp
    ) {
        User user = verifyAndGetUser(phoneNumber, otp);

        return mapToUserResponse(user);
    }

    public AuthResponse verifyAndAuthenticate(
            String phoneNumber,
            String otp
    ) {
        if (!otpProvider.verifyOtp(phoneNumber, otp)) {
            throw new IllegalArgumentException("Invalid or expired OTP");
        }

        var existingUser = userRepository.findByPhoneNumber(phoneNumber);

        boolean isNewUser = existingUser.isEmpty();

        User user = existingUser.orElseGet(
                () -> createNewUser(phoneNumber)
        );

        String accessToken = jwtService.generateToken(
                user.getId(),
                user.getRole().name()
        );

        return new AuthResponse(
                accessToken,
                null,
                "Bearer",
                isNewUser,
                mapToUserResponse(user)
        );
    }

    private UserResponse mapToUserResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getPhoneNumber(),
                user.getName(),
                user.getUsername(),
                user.getRole().name()
        );
    }

    private User createNewUser(String phoneNumber) {

        User user = new User(phoneNumber);

        user.setUsername(usernameGeneratorService.generateUsername());

        return userRepository.save(user);
    }
}
