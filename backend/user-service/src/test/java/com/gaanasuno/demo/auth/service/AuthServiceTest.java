package com.gaanasuno.demo.auth.service;

import com.gaanasuno.demo.auth.dto.AuthResponse;
import com.gaanasuno.demo.contract.OtpProvider;
import com.gaanasuno.demo.user.dto.UserResponse;
import com.gaanasuno.demo.enums.Role;
import com.gaanasuno.demo.user.model.User;
import com.gaanasuno.demo.user.repository.UserRepository;
import com.gaanasuno.demo.security.service.JWTService;
import com.gaanasuno.demo.user.username.service.UsernameGeneratorService;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AuthServiceTest {

    UserRepository userRepository = mock(UserRepository.class);
    @Mock
    private JWTService jwtService;

    UsernameGeneratorService usernameGeneratorService =
            mock(UsernameGeneratorService.class);

    @Test
    void shouldSendOtpToPhoneNumber() {
        OtpProvider otpProvider = mock(OtpProvider.class);

        AuthService authService = new AuthService(otpProvider,userRepository, jwtService,usernameGeneratorService);

        authService.sendOtp("+919876543210");

        verify(otpProvider).sendOtp("+919876543210");
    }

    @Test
    void shouldReturnOtpSentResponse() {
        OtpProvider otpProvider = mock(OtpProvider.class);

        AuthService authService = new AuthService(otpProvider,userRepository, jwtService,usernameGeneratorService);

        var response = authService.sendOtp("+919876543210");

        assertEquals("OTP sent successfully", response.message());
        assertEquals(300, response.expiresInSeconds());

        verify(otpProvider).sendOtp("+919876543210");
    }

    @Test
    void shouldVerifyOtpThroughOtpProvider() {
        OtpProvider otpProvider = mock(OtpProvider.class);

        when(otpProvider.verifyOtp("+919876543210", "123456"))
                .thenReturn(true);

        AuthService authService = new AuthService(otpProvider,userRepository, jwtService,usernameGeneratorService);

        boolean result = authService.verifyOtp("+919876543210", "123456");

        assertTrue(result);

        verify(otpProvider).verifyOtp("+919876543210", "123456");
    }

    @Test
    void shouldReturnExistingUserAfterSuccessfulOtpVerification() {
        OtpProvider otpProvider = mock(OtpProvider.class);


        when(otpProvider.verifyOtp("+919876543210", "123456"))
                .thenReturn(true);

        User existingUser = new User("+919876543210");

        when(userRepository.findByPhoneNumber("+919876543210"))
                .thenReturn(Optional.of(existingUser));

        AuthService authService = new AuthService(otpProvider, userRepository, jwtService,usernameGeneratorService);

        User result = authService.verifyAndGetUser(
                "+919876543210",
                "123456"
        );

        assertSame(existingUser, result);
        verify(userRepository).findByPhoneNumber("+919876543210");
    }

    @Test
    void shouldCreateNewUserAfterSuccessfulOtpVerification() {
        OtpProvider otpProvider = mock(OtpProvider.class);
        UserRepository userRepository = mock(UserRepository.class);

        when(otpProvider.verifyOtp("+919876543210", "123456"))
                .thenReturn(true);

        when(userRepository.findByPhoneNumber("+919876543210"))
                .thenReturn(Optional.empty());

        User savedUser = new User("+919876543210");

        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        when(usernameGeneratorService.generateUsername())
                .thenReturn("user_a8k29x");

        AuthService authService = new AuthService(otpProvider, userRepository, jwtService,usernameGeneratorService);

        User result = authService.verifyAndGetUser(
                "+919876543210",
                "123456"
        );

        assertEquals("+919876543210", result.getPhoneNumber());
        assertEquals("user_a8k29x", result.getUsername());
        verify(userRepository).save(any(User.class));
        verify(usernameGeneratorService).generateUsername();
    }

    @Test
    void shouldNotCreateUserWhenOtpIsInvalid() {
        OtpProvider otpProvider = mock(OtpProvider.class);
        UserRepository userRepository = mock(UserRepository.class);

        when(otpProvider.verifyOtp("+919876543210", "000000"))
                .thenReturn(false);

        AuthService authService = new AuthService(
                otpProvider,
                userRepository,
                jwtService,
                usernameGeneratorService
        );

        assertThrows(
                IllegalArgumentException.class,
                () -> authService.verifyAndGetUser(
                        "+919876543210",
                        "000000"
                )
        );

        verifyNoInteractions(userRepository);
    }

    @Test
    void shouldReturnUserResponseAfterSuccessfulAuthentication() {
        OtpProvider otpProvider = mock(OtpProvider.class);
        UserRepository userRepository = mock(UserRepository.class);

        when(otpProvider.verifyOtp("+919876543210", "123456"))
                .thenReturn(true);

        User existingUser = new User("+919876543210");
        existingUser.setName("Sairaj");
        existingUser.setUsername("user_a8k29x");

        when(userRepository.findByPhoneNumber("+919876543210"))
                .thenReturn(Optional.of(existingUser));

        AuthService authService = new AuthService(
                otpProvider,
                userRepository,
                jwtService,
                usernameGeneratorService
        );

        UserResponse response = authService.verifyAndGetUserResponse(
                "+919876543210",
                "123456"
        );

        assertEquals("+919876543210", response.phoneNumber());
        assertEquals("Sairaj", response.name());
        assertEquals("USER", response.role());
        assertEquals("user_a8k29x", response.username());
    }

    @Test
    void shouldGenerateJwtAfterSuccessfulOtpVerification() {
        OtpProvider otpProvider = mock(OtpProvider.class);
        UserRepository userRepository = mock(UserRepository.class);
        JWTService jwtService = mock(JWTService.class);

        when(otpProvider.verifyOtp("+919876543210", "123456"))
                .thenReturn(true);

        User user = mock(User.class);

        when(user.getId()).thenReturn(1L);
        when(user.getRole()).thenReturn(Role.USER);
        when(user.getPhoneNumber()).thenReturn("+919876543210");

        when(userRepository.findByPhoneNumber("+919876543210"))
                .thenReturn(Optional.of(user));

        when(jwtService.generateToken(1L, "USER"))
                .thenReturn("mock-access-token");

        AuthService authService = new AuthService(
                otpProvider,
                userRepository,
                jwtService,
                usernameGeneratorService
        );

        AuthResponse response = authService.verifyAndAuthenticate(
                "+919876543210",
                "123456"
        );

        assertEquals("mock-access-token", response.accessToken());

        verify(jwtService).generateToken(1L, "USER");
    }

    @Test
    void shouldMarkNewUserWhenRegisteringForFirstTime() {
        OtpProvider otpProvider = mock(OtpProvider.class);
        UserRepository userRepository = mock(UserRepository.class);
        JWTService jwtService = mock(JWTService.class);

        when(otpProvider.verifyOtp("+919876543210", "123456"))
                .thenReturn(true);

        when(userRepository.findByPhoneNumber("+919876543210"))
                .thenReturn(Optional.empty());

        User newUser = mock(User.class);

        when(newUser.getId()).thenReturn(1L);
        when(newUser.getRole()).thenReturn(Role.USER);
        when(newUser.getPhoneNumber()).thenReturn("+919876543210");

        when(userRepository.save(any(User.class)))
                .thenReturn(newUser);

        when(jwtService.generateToken(1L, "USER"))
                .thenReturn("mock-access-token");

        when(usernameGeneratorService.generateUsername())
                .thenReturn("user_b7m42p");

        AuthService authService = new AuthService(
                otpProvider,
                userRepository,
                jwtService,
                usernameGeneratorService
        );

        AuthResponse response = authService.verifyAndAuthenticate(
                "+919876543210",
                "123456"
        );

        assertTrue(response.isNewUser());

        verify(userRepository).save(any(User.class));
        verify(usernameGeneratorService).generateUsername();
    }


    @Test
    void shouldMarkExistingUserAsNotNewUser() {
        OtpProvider otpProvider = mock(OtpProvider.class);
        UserRepository userRepository = mock(UserRepository.class);
        JWTService jwtService = mock(JWTService.class);

        when(otpProvider.verifyOtp("+919876543210", "123456"))
                .thenReturn(true);

        User existingUser = mock(User.class);

        when(existingUser.getId()).thenReturn(1L);
        when(existingUser.getRole()).thenReturn(Role.USER);
        when(existingUser.getPhoneNumber()).thenReturn("+919876543210");

        when(userRepository.findByPhoneNumber("+919876543210"))
                .thenReturn(Optional.of(existingUser));

        when(jwtService.generateToken(1L, "USER"))
                .thenReturn("mock-access-token");

        AuthService authService = new AuthService(
                otpProvider,
                userRepository,
                jwtService,
                usernameGeneratorService
        );

        AuthResponse response = authService.verifyAndAuthenticate(
                "+919876543210",
                "123456"
        );

        assertFalse(response.isNewUser());

        verify(userRepository, never()).save(any(User.class));
    }


    @Test
    void shouldNotGenerateJwtWhenOtpIsInvalid() {
        OtpProvider otpProvider = mock(OtpProvider.class);
        UserRepository userRepository = mock(UserRepository.class);
        JWTService jwtService = mock(JWTService.class);

        when(otpProvider.verifyOtp("+919876543210", "000000"))
                .thenReturn(false);

        AuthService authService = new AuthService(
                otpProvider,
                userRepository,
                jwtService,
                usernameGeneratorService
        );

        assertThrows(
                IllegalArgumentException.class,
                () -> authService.verifyAndAuthenticate(
                        "+919876543210",
                        "000000"
                )
        );

        verifyNoInteractions(userRepository, jwtService);
    }




}
