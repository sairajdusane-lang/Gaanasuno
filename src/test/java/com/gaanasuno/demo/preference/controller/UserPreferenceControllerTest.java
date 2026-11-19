
package com.gaanasuno.demo.preference.controller;

import com.gaanasuno.demo.enums.MusicGenre;
import com.gaanasuno.demo.enums.MusicLanguage;
import com.gaanasuno.demo.user.preference.dto.UpdateUserPreferenceRequest;
import com.gaanasuno.demo.user.preference.controller.UserPreferenceController;
import com.gaanasuno.demo.user.preference.dto.UserPreferenceResponse;
import com.gaanasuno.demo.user.preference.service.UserPreferenceService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserPreferenceControllerTest {

    @Mock
    private UserPreferenceService userPreferenceService;

    @InjectMocks
    private UserPreferenceController userPreferenceController;

    @Test
    void shouldReturnCurrentUserPreferences() {

        // Arrange
        UserPreferenceResponse response =
                new UserPreferenceResponse(
                        List.of(
                                MusicLanguage.ENGLISH,
                                MusicLanguage.HINDI
                        ),
                        List.of(
                                MusicGenre.ROCK,
                                MusicGenre.JAZZ
                        )
                );

        when(userPreferenceService.getPreferences(1L))
                .thenReturn(response);

        // Act
        ResponseEntity<UserPreferenceResponse> result =
                userPreferenceController.getCurrentUserPreferences("1");

        // Assert
        assertEquals(200, result.getStatusCode().value());
        assertEquals(response, result.getBody());

        verify(userPreferenceService).getPreferences(1L);
    }

    @Test
    void shouldUpdateCurrentUserPreferences() {

        // Arrange
        UpdateUserPreferenceRequest request =
                new UpdateUserPreferenceRequest(
                        List.of(
                                MusicLanguage.HINDI,
                                MusicLanguage.MARATHI
                        ),
                        List.of(
                                MusicGenre.CLASSICAL,
                                MusicGenre.ROCK
                        )
                );

        // Act
        ResponseEntity<Void> result =
                userPreferenceController.updateCurrentUserPreferences(
                        "1",
                        request
                );

        // Assert
        assertEquals(200, result.getStatusCode().value());

        verify(userPreferenceService).updatePreferences(1L, request);
    }
}
