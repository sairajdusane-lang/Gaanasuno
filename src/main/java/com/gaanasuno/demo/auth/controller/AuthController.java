package com.gaanasuno.demo.auth.controller;

import com.gaanasuno.demo.auth.dto.AuthResponse;
import com.gaanasuno.demo.auth.service.AuthService;
import com.gaanasuno.demo.otp.dto.SendOtpRequest;
import com.gaanasuno.demo.otp.dto.SendOtpResponse;
import com.gaanasuno.demo.otp.dto.VerifyOtpRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/send-otp")
    public ResponseEntity<SendOtpResponse> sendOtp(
            @Valid @RequestBody SendOtpRequest request
    ) {
        SendOtpResponse response =
                authService.sendOtp(request.phoneNumber());

        return ResponseEntity.ok(response);
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<AuthResponse> verifyOtp(
            @Valid @RequestBody VerifyOtpRequest request
    ) {
        AuthResponse response = authService.verifyAndAuthenticate(
                request.phoneNumber(),
                request.otp()
        );

        return ResponseEntity.ok(response);
    }
}
