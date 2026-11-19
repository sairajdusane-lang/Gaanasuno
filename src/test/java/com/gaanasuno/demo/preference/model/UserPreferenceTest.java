
package com.gaanasuno.demo.preference.model;

import com.gaanasuno.demo.user.model.User;
import com.gaanasuno.demo.enums.MusicGenre;
import com.gaanasuno.demo.enums.MusicLanguage;
import com.gaanasuno.demo.user.preference.model.UserPreference;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class UserPreferenceTest {

    @Test
    void shouldCreateUserPreferenceWithLanguagesAndGenres() {

        UserPreference preference = new UserPreference(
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

        assertEquals(
                List.of(
                        MusicLanguage.ENGLISH,
                        MusicLanguage.HINDI,
                        MusicLanguage.MARATHI
                ),
                preference.getPreferredLanguages()
        );

        assertEquals(
                List.of(MusicGenre.ROCK, MusicGenre.JAZZ),
                preference.getFavouriteGenres()
        );
    }

    @Test
    void shouldAssociatePreferenceWithUser() {

        User user = new User("9876543210");

        UserPreference preference = new UserPreference(
                List.of(MusicLanguage.ENGLISH, MusicLanguage.HINDI),
                List.of(MusicGenre.ROCK, MusicGenre.JAZZ)
        );

        preference.setUser(user);

        assertNotNull(preference.getUser());
        assertEquals(user, preference.getUser());
    }
}
