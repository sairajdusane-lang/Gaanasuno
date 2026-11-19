
package com.gaanasuno.demo.preference.repository;

import com.gaanasuno.demo.user.model.User;
import com.gaanasuno.demo.user.repository.UserRepository;
import com.gaanasuno.demo.enums.MusicGenre;
import com.gaanasuno.demo.enums.MusicLanguage;
import com.gaanasuno.demo.user.preference.model.UserPreference;
import com.gaanasuno.demo.user.preference.repository.UserPreferenceRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
@ActiveProfiles("test")
@AutoConfigureTestDatabase(
        replace = AutoConfigureTestDatabase.Replace.NONE
)
class UserPreferenceRepositoryTest {

    @Autowired
    private UserPreferenceRepository preferenceRepository;

    @Autowired
    private UserRepository userRepository;

    @Test
    void shouldSaveAndRetrievePreferencesByUserId() {

        // Arrange
        User user = new User("9876543210");
        user = userRepository.save(user);

        UserPreference preference =
                new UserPreference(
                        List.of(
                                MusicLanguage.ENGLISH,
                                MusicLanguage.HINDI,
                                MusicLanguage.MARATHI
                        ),
                        List.of(
                                MusicGenre.ROCK,
                                MusicGenre.JAZZ,
                                MusicGenre.CLASSICAL
                        )
                );

        preference.setUser(user);

        // Act
        preferenceRepository.saveAndFlush(preference);

        Optional<UserPreference> result =
                preferenceRepository.findByUserId(user.getId());

        // Assert
        assertTrue(result.isPresent());

        assertEquals(
                List.of(
                        MusicLanguage.ENGLISH,
                        MusicLanguage.HINDI,
                        MusicLanguage.MARATHI
                ),
                result.get().getPreferredLanguages()
        );

        assertEquals(
                List.of(
                        MusicGenre.ROCK,
                        MusicGenre.JAZZ,
                        MusicGenre.CLASSICAL
                ),
                result.get().getFavouriteGenres()
        );
    }
}
