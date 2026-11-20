package com.gaanasuno.demo.user.service;

import com.gaanasuno.demo.enums.Role;
import com.gaanasuno.demo.exception.UsernameAlreadyTakenException;
import com.gaanasuno.demo.user.dto.UpdateUserRequest;
import com.gaanasuno.demo.user.dto.UserResponse;
import com.gaanasuno.demo.user.model.User;
import com.gaanasuno.demo.user.repository.UserRepository;
import com.gaanasuno.demo.user.search.dto.UserSearchResponse;
import com.gaanasuno.demo.user.username.dto.UpdateUsernameRequest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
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

    @Test
    void shouldUpdateUsernameSuccessfully() {

        User user = new User("+919876543210");
        user.setId(1L);
        user.setName("Sairaj");
        user.setUsername("old_username");
        user.setRole(Role.USER);

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(user));

        when(userRepository.existsByUsernameAndIdNot("new_username", 1L))
                .thenReturn(false);

        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        UpdateUsernameRequest request =
                new UpdateUsernameRequest("new_username");

        UserResponse response = userService.updateUsername(1L, request);

        assertEquals("new_username", response.username());
        assertEquals(1L, response.id());

        verify(userRepository).save(user);
    }

    @Test
    void shouldThrowExceptionWhenUsernameIsAlreadyTaken() {

        User user = new User("+919876543210");
        user.setId(1L);
        user.setRole(Role.USER);

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(user));

        when(userRepository.existsByUsernameAndIdNot("taken_username", 1L))
                .thenReturn(true);

        UpdateUsernameRequest request =
                new UpdateUsernameRequest("taken_username");

        assertThrows(
                UsernameAlreadyTakenException.class,
                () -> userService.updateUsername(1L, request)
        );

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void shouldAllowUserToKeepTheirCurrentUsername() {

        User user = new User("+919876543210");
        user.setId(1L);
        user.setUsername("sairaj_123");
        user.setRole(Role.USER);

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(user));

        when(userRepository.existsByUsernameAndIdNot("sairaj_123", 1L))
                .thenReturn(false);

        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        UpdateUsernameRequest request =
                new UpdateUsernameRequest("sairaj_123");

        UserResponse response = userService.updateUsername(1L, request);

        assertEquals("sairaj_123", response.username());

        verify(userRepository).save(user);
    }

    @Test
    void shouldSetUsernameWhenCurrentUsernameIsNull() {

        User user = new User("+919876543210");
        user.setId(1L);
        user.setUsername(null);
        user.setRole(Role.USER);

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(user));

        when(userRepository.existsByUsernameAndIdNot("sairaj_123", 1L))
                .thenReturn(false);

        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        UpdateUsernameRequest request =
                new UpdateUsernameRequest("sairaj_123");

        UserResponse response = userService.updateUsername(1L, request);

        assertEquals("sairaj_123", response.username());

        verify(userRepository).save(user);
    }

    @Test
    void shouldThrowExceptionWhenUserDoesNotExistForUsernameUpdate() {

        when(userRepository.findById(99L))
                .thenReturn(Optional.empty());

        UpdateUsernameRequest request =
                new UpdateUsernameRequest("sairaj_123");

        assertThrows(
                IllegalArgumentException.class,
                () -> userService.updateUsername(99L, request)
        );

        verify(userRepository, never())
                .existsByUsernameAndIdNot(anyString(), anyLong());

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void shouldReturnMatchingUsersByUsername() {

        User firstUser = new User("+919876543210");
        firstUser.setUsername("sairaj_123");
        firstUser.setName("Sairaj");
        firstUser.setId(2L);

        User secondUser = new User("+919876543211");
        secondUser.setUsername("sairaj_dev");
        secondUser.setName("Rahul");
        secondUser.setId(3L);

        when(userRepository.findTop20ByUsernameContainingIgnoreCaseAndIdNot(
                "sair", 1L
        )).thenReturn(List.of(firstUser, secondUser));

        List<UserSearchResponse> result = userService.searchUsers("sair", 1L);

        assertEquals(2, result.size());

        assertEquals(2L, result.get(0).id());
        assertEquals("Sairaj", result.get(0).name());
        assertEquals("sairaj_123", result.get(0).username());

        assertEquals(3L, result.get(1).id());
        assertEquals("Rahul", result.get(1).name());
        assertEquals("sairaj_dev", result.get(1).username());

        verify(userRepository).findTop20ByUsernameContainingIgnoreCaseAndIdNot(
                "sair", 1L
        );
    }

    @Test
    void shouldReturnEmptyListWhenNoUsersMatch() {

        when(userRepository.findTop20ByUsernameContainingIgnoreCaseAndIdNot(
                "unknown", 1L
        )).thenReturn(List.of());

        List<UserSearchResponse> result = userService.searchUsers("unknown", 1L);

        assertTrue(result.isEmpty());
    }

    @Test
    void shouldRejectBlankUsernameSearch() {

        assertThrows(
                IllegalArgumentException.class,
                () -> userService.searchUsers("   ", 1L)
        );

        verifyNoInteractions(userRepository);
    }

    @Test
    void shouldTrimUsernameSearchTerm() {

        when(userRepository.findTop20ByUsernameContainingIgnoreCaseAndIdNot(
                "sair", 1L
        )).thenReturn(List.of());

        List<UserSearchResponse> result = userService.searchUsers(" sair ", 1L);

        assertTrue(result.isEmpty());

        verify(userRepository).findTop20ByUsernameContainingIgnoreCaseAndIdNot(
                "sair", 1L
        );
    }
}
