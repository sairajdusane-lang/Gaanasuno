package com.gaanasuno.demo.user.service;

import com.gaanasuno.demo.enums.Role;
import com.gaanasuno.demo.user.dto.UpdateUserRequest;
import com.gaanasuno.demo.user.dto.UserResponse;
import com.gaanasuno.demo.user.model.User;
import com.gaanasuno.demo.user.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UserService userService;

    @Test
    void shouldReturnCurrentUserProfile() {

        User user = new User("+919876543210");
        user.setName("Sairaj");
        user.setRole(Role.USER);

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));

        UserService userService = new UserService(userRepository);

        UserResponse response = userService.getCurrentUser(1L);

        assertEquals("+919876543210", response.phoneNumber());
        assertEquals("Sairaj", response.name());
        assertEquals("USER", response.role());

        verify(userRepository).findById(1L);
    }

    @Test
    void shouldThrowExceptionWhenUserDoesNotExist() {

        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        UserService userService = new UserService(userRepository);

        assertThrows(
                IllegalArgumentException.class,
                () -> userService.getCurrentUser(99L)
        );

        verify(userRepository).findById(99L);
    }

    @Test
    void shouldUpdateCurrentUserName() {
        User user = new User("+919876543210");
        user.setId(1L);
        user.setPhoneNumber("+919876543210");
        user.setName("Old Name");
        user.setRole(Role.USER);

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(user));

        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        UpdateUserRequest request = new UpdateUserRequest("New Name");

        UserResponse response = userService.updateCurrentUser(1L, request);

        assertEquals("New Name", response.name());
        assertEquals(1L, response.id());
        assertEquals("+919876543210", response.phoneNumber());
        assertEquals("USER", response.role());

        verify(userRepository).save(user);
    }
}
