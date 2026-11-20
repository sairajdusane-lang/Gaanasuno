package com.gaanasuno.demo.auth.controller;


import com.gaanasuno.demo.auth.dto.AuthResponse;
import com.gaanasuno.demo.auth.service.AuthService;
import com.gaanasuno.demo.otp.dto.SendOtpRequest;
import com.gaanasuno.demo.otp.dto.SendOtpResponse;
import com.gaanasuno.demo.otp.dto.VerifyOtpRequest;
import com.gaanasuno.demo.user.dto.UserResponse;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import tools.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@AutoConfigureMockMvc(addFilters = false)
@WebMvcTest(AuthController.class)
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private AuthService authService;

    @Test
    void shouldSendOtpToPhoneNumber() throws Exception {

        SendOtpRequest request =
                new SendOtpRequest("+919876543210");

        when(authService.sendOtp("+919876543210"))
                .thenReturn(
                        new SendOtpResponse(
                                "OTP sent successfully",
                                300
                        )
                );

        mockMvc.perform(post("/api/auth/send-otp")
                        .with(SecurityMockMvcRequestPostProcessors.csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message")
                        .value("OTP sent successfully"))
                .andExpect(jsonPath("$.expiresInSeconds")
                        .value(300));

        verify(authService).sendOtp("+919876543210");
    }

    @Test
    void shouldRejectInvalidPhoneNumber() throws Exception {

        SendOtpRequest request = new SendOtpRequest("12345");

        mockMvc.perform(post("/api/auth/send-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(authService);
    }

    @Test
    void shouldVerifyOtpAndReturnAuthResponse() throws Exception {

        VerifyOtpRequest request =
                new VerifyOtpRequest("+919876543210", "123456");

        AuthResponse response = new AuthResponse(
                "access-token",
                null,
                "Bearer",
                true,
                new UserResponse(
                        1L,
                        "+919876543210",
                        null,
                        "user_a8k29x",
                        "USER"
                )
        );

        when(authService.verifyAndAuthenticate("+919876543210", "123456"))
                .thenReturn(response);

        mockMvc.perform(post("/api/auth/verify-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").value("access-token"))
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.isNewUser").value(true))
                .andExpect(jsonPath("$.user.id").value(1));

        verify(authService).verifyAndAuthenticate("+919876543210", "123456");
    }

    @Test
    void shouldReturnBadRequestWhenOtpIsInvalid() throws Exception {

        VerifyOtpRequest request =
                new VerifyOtpRequest("+919876543210", "123456");

        when(authService.verifyAndAuthenticate("+919876543210", "123456"))
                .thenThrow(new IllegalArgumentException("Invalid or expired OTP"));

        mockMvc.perform(post("/api/auth/verify-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }
}