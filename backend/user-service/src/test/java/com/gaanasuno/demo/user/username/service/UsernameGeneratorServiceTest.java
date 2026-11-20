package com.gaanasuno.demo.user.username.service;


import com.gaanasuno.demo.user.repository.UserRepository;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class UsernameGeneratorServiceTest {

    private final UserRepository userRepository =
            mock(UserRepository.class);

    private final UsernameGeneratorService usernameGeneratorService =
            new UsernameGeneratorService(userRepository);

    @Test
    void shouldGenerateUsernameWithValidFormat() {

        when(userRepository.existsByUsername(anyString()))
                .thenReturn(false);

        String username = usernameGeneratorService.generateUsername();

        assertNotNull(username);
        assertTrue(username.matches("user_[a-z0-9]{6}"));

        verify(userRepository).existsByUsername(username);
    }

    @Test
    void shouldGenerateAnotherUsernameWhenFirstUsernameAlreadyExists() {

        when(userRepository.existsByUsername(anyString()))
                .thenReturn(true)
                .thenReturn(false);

        String username = usernameGeneratorService.generateUsername();

        assertNotNull(username);
        assertTrue(username.matches("user_[a-z0-9]{6}"));

        verify(userRepository, times(2)).existsByUsername(anyString());
    }

    @Test
    void shouldThrowExceptionWhenUnableToGenerateUniqueUsername() {

        when(userRepository.existsByUsername(anyString()))
                .thenReturn(true);

        assertThrows(
                IllegalStateException.class,
                () -> usernameGeneratorService.generateUsername()
        );

        verify(userRepository, times(10)).existsByUsername(anyString());
    }
}

