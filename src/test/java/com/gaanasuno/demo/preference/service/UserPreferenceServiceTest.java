
package com.gaanasuno.demo.preference.service;

import com.gaanasuno.demo.enums.MusicGenre;
import com.gaanasuno.demo.enums.MusicLanguage;
import com.gaanasuno.demo.exception.UserNotFoundException;
import com.gaanasuno.demo.user.model.User;
import com.gaanasuno.demo.user.preference.repository.UserPreferenceRepository;
import com.gaanasuno.demo.user.preference.service.UserPreferenceService;
import com.gaanasuno.demo.user.repository.UserRepository;
import com.gaanasuno.demo.user.preference.dto.UpdateUserPreferenceRequest;
import com.gaanasuno.demo.user.preference.dto.UserPreferenceResponse;
import com.gaanasuno.demo.user.preference.model.UserPreference;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserPreferenceServiceTest {

    @Mock
    private UserPreferenceRepository preferenceRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UserPreferenceService userPreferenceService;

    @Test
    void shouldSavePreferencesForUser() {

        // Arrange
        Long userId = 1L;
        User user = new User("9876543210");

        when(userRepository.findById(userId))
                .thenReturn(Optional.of(user));

        when(preferenceRepository.findByUserId(userId))
                .thenReturn(Optional.empty());

        UpdateUserPreferenceRequest request =
                new UpdateUserPreferenceRequest(
                        List.of(
                                MusicLanguage.ENGLISH,
                                MusicLanguage.HINDI
                        ),
                        List.of(
                                MusicGenre.ROCK,
                                MusicGenre.JAZZ
                        )
                );

        // Act
        userPreferenceService.updatePreferences(userId, request);

        // Assert
        verify(preferenceRepository).save(any(UserPreference.class));
    }

    @Test
    void shouldAssociatePreferencesWithUserBeforeSaving() {

        // Arrange
        Long userId = 1L;
        User user = new User("9876543210");

        when(userRepository.findById(userId))
                .thenReturn(Optional.of(user));

        when(preferenceRepository.findByUserId(userId))
                .thenReturn(Optional.empty());

        UpdateUserPreferenceRequest request =
                new UpdateUserPreferenceRequest(
                        List.of(MusicLanguage.ENGLISH),
                        List.of(MusicGenre.ROCK, MusicGenre.JAZZ)
                );

        // Act
        userPreferenceService.updatePreferences(userId, request);

        // Assert
        ArgumentCaptor<UserPreference> captor =
                ArgumentCaptor.forClass(UserPreference.class);

        verify(preferenceRepository).save(captor.capture());

        assertEquals(user, captor.getValue().getUser());
    }

    @Test
    void shouldUpdateExistingPreferencesInsteadOfCreatingNewOnes() {

        // Arrange
        Long userId = 1L;
        User user = new User("9876543210");

        UserPreference existingPreference =
                new UserPreference(
                        List.of(MusicLanguage.HINDI),
                        List.of(MusicGenre.CLASSICAL)
                );

        existingPreference.setUser(user);

        when(userRepository.findById(userId))
                .thenReturn(Optional.of(user));

        when(preferenceRepository.findByUserId(userId))
                .thenReturn(Optional.of(existingPreference));

        UpdateUserPreferenceRequest request =
                new UpdateUserPreferenceRequest(
                        List.of(
                                MusicLanguage.ENGLISH,
                                MusicLanguage.MARATHI
                        ),
                        List.of(
                                MusicGenre.ROCK,
                                MusicGenre.JAZZ
                        )
                );

        // Act
        userPreferenceService.updatePreferences(userId, request);

        // Assert
        verify(preferenceRepository).save(existingPreference);

        assertEquals(
                List.of(MusicLanguage.ENGLISH, MusicLanguage.MARATHI),
                existingPreference.getPreferredLanguages()
        );

        assertEquals(
                List.of(MusicGenre.ROCK, MusicGenre.JAZZ),
                existingPreference.getFavouriteGenres()
        );
    }

    @Test
    void shouldThrowExceptionWhenUserDoesNotExist() {

        // Arrange
        Long userId = 99L;

        when(userRepository.findById(userId))
                .thenReturn(Optional.empty());

        UpdateUserPreferenceRequest request =
                new UpdateUserPreferenceRequest(
                        List.of(MusicLanguage.ENGLISH),
                        List.of(MusicGenre.ROCK)
                );

        // Act & Assert
        assertThrows(
                UserNotFoundException.class,
                () -> userPreferenceService.updatePreferences(userId, request)
        );

        verify(preferenceRepository, never()).save(any(UserPreference.class));
    }

    @Test
    void shouldReturnExistingPreferencesForUser() {

        // Arrange
        Long userId = 1L;
        User user = new User("9876543210");

        UserPreference preference =
                new UserPreference(
                        List.of(
                                MusicLanguage.HINDI,
                                MusicLanguage.MARATHI
                        ),
                        List.of(
                                MusicGenre.CLASSICAL,
                                MusicGenre.JAZZ
                        )
                );

        preference.setUser(user);

        when(userRepository.findById(userId))
                .thenReturn(Optional.of(user));

        when(preferenceRepository.findByUserId(userId))
                .thenReturn(Optional.of(preference));

        // Act
        UserPreferenceResponse response =
                userPreferenceService.getPreferences(userId);

        // Assert
        assertEquals(
                List.of(MusicLanguage.HINDI, MusicLanguage.MARATHI),
                response.preferredLanguages()
        );

        assertEquals(
                List.of(MusicGenre.CLASSICAL, MusicGenre.JAZZ),
                response.favouriteGenres()
        );
    }

    @Test
    void shouldReturnDefaultPreferencesWhenUserHasNoPreferences() {

        // Arrange
        Long userId = 1L;
        User user = new User("9876543210");

        when(userRepository.findById(userId))
                .thenReturn(Optional.of(user));

        when(preferenceRepository.findByUserId(userId))
                .thenReturn(Optional.empty());

        // Act
        UserPreferenceResponse response =
                userPreferenceService.getPreferences(userId);

        // Assert
        assertEquals(List.of(), response.preferredLanguages());
        assertEquals(List.of(), response.favouriteGenres());
    }

    @Test
    void shouldThrowExceptionWhenGettingPreferencesForNonExistingUser() {

        // Arrange
        Long userId = 99L;

        when(userRepository.findById(userId))
                .thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(
                UserNotFoundException.class,
                () -> userPreferenceService.getPreferences(userId)
        );

        verify(preferenceRepository, never()).findByUserId(userId);
    }
}
