
package com.gaanasuno.demo.preference.dto;

import com.gaanasuno.demo.enums.MusicGenre;
import com.gaanasuno.demo.enums.MusicLanguage;
import com.gaanasuno.demo.user.preference.dto.UpdateUserPreferenceRequest;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class UpdateUserPreferenceRequestTest {

    private Validator validator;

    @BeforeEach
    void setUp() {
        validator = Validation
                .buildDefaultValidatorFactory()
                .getValidator();
    }

    @Test
    void shouldAcceptValidUserPreferences() {

        UpdateUserPreferenceRequest request =
                new UpdateUserPreferenceRequest(
                        List.of(
                                MusicLanguage.ENGLISH,
                                MusicLanguage.HINDI,
                                MusicLanguage.MARATHI
                        ),
                        List.of(
                                MusicGenre.ROCK,
                                MusicGenre.JAZZ
                        )
                );

        var violations = validator.validate(request);

        assertTrue(violations.isEmpty());
    }

    @Test
    void shouldRejectMoreThanTenPreferredLanguages() {

        UpdateUserPreferenceRequest request =
                new UpdateUserPreferenceRequest(
                        List.of(
                                MusicLanguage.ENGLISH,
                                MusicLanguage.HINDI,
                                MusicLanguage.MARATHI,
                                MusicLanguage.PUNJABI,
                                MusicLanguage.TAMIL,
                                MusicLanguage.TELUGU,
                                MusicLanguage.KANNADA,
                                MusicLanguage.MALAYALAM,
                                MusicLanguage.BENGALI,
                                MusicLanguage.GUJARATI,
                                MusicLanguage.URDU
                        ),
                        List.of(MusicGenre.ROCK)
                );

        var violations = validator.validate(request);

        assertEquals(1, violations.size());
    }

    @Test
    void shouldRejectMoreThanTenFavouriteGenres() {

        UpdateUserPreferenceRequest request =
                new UpdateUserPreferenceRequest(
                        List.of(MusicLanguage.ENGLISH),
                        List.of(
                                MusicGenre.CLASSICAL,
                                MusicGenre.ROCK,
                                MusicGenre.POP,
                                MusicGenre.JAZZ,
                                MusicGenre.INDIE,
                                MusicGenre.HIP_HOP,
                                MusicGenre.BOLLYWOOD,
                                MusicGenre.ELECTRONIC,
                                MusicGenre.DEVOTIONAL,
                                MusicGenre.FOLK,
                                MusicGenre.ROCK
                        )
                );

        var violations = validator.validate(request);

        assertEquals(1, violations.size());
    }

    @Test
    void shouldAllowEmptyPreferenceLists() {

        UpdateUserPreferenceRequest request =
                new UpdateUserPreferenceRequest(
                        List.of(),
                        List.of()
                );

        var violations = validator.validate(request);

        assertTrue(violations.isEmpty());
    }

    @Test
    void shouldRejectNullPreferredLanguages() {

        UpdateUserPreferenceRequest request =
                new UpdateUserPreferenceRequest(
                        null,
                        List.of(MusicGenre.ROCK)
                );

        var violations = validator.validate(request);

        assertEquals(1, violations.size());
    }

    @Test
    void shouldRejectNullFavouriteGenres() {

        UpdateUserPreferenceRequest request =
                new UpdateUserPreferenceRequest(
                        List.of(MusicLanguage.ENGLISH),
                        null
                );

        var violations = validator.validate(request);

        assertEquals(1, violations.size());
    }
}
