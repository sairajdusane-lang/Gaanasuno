package com.gaanasuno.demo.user.repository;

import com.gaanasuno.demo.user.model.User;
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
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class UserRepositoryTest {

    @Autowired
    private UserRepository userRepository;

    @Test
    void shouldFindUserByPhoneNumber() {

        User user = new User("+919876543210");

        userRepository.save(user);

        Optional<User> result =
                userRepository.findByPhoneNumber("+919876543210");

        assertTrue(result.isPresent());
        assertEquals("+919876543210",
                result.get().getPhoneNumber());
    }

    @Test
    void shouldReturnEmptyWhenPhoneNumberDoesNotExist() {

        Optional<User> result =
                userRepository.findByPhoneNumber("+919999999999");

        assertTrue(result.isEmpty());
    }


    @Test
    void shouldNotAllowDuplicatePhoneNumbers() {

        User firstUser = new User("+919876543210");
        userRepository.saveAndFlush(firstUser);

        User secondUser = new User("+919876543210");

        assertThrows(
                org.springframework.dao.DataIntegrityViolationException.class,
                () -> userRepository.saveAndFlush(secondUser)
        );
    }

    @Test
    void shouldFindUsersByPartialUsername() {

        User user = new User("+919876543210");
        user.setUsername("sairaj_123");

        userRepository.save(user);

        List<User> results =
                userRepository.findTop20ByUsernameContainingIgnoreCaseAndIdNot(
                        "sair", 999L
                );

        assertEquals(1, results.size());
        assertEquals("sairaj_123", results.get(0).getUsername());
    }

    @Test
    void shouldFindUsersIgnoringUsernameCase() {

        User user = new User("+919876543210");
        user.setUsername("sairaj_123");

        userRepository.save(user);

        List<User> results =
                userRepository.findTop20ByUsernameContainingIgnoreCaseAndIdNot(
                        "SAIR", 999L
                );

        assertEquals(1, results.size());
        assertEquals("sairaj_123", results.get(0).getUsername());
    }

    @Test
    void shouldExcludeCurrentUserFromSearchResults() {

        User currentUser = new User("+919876543210");
        currentUser.setUsername("sairaj_123");

        User anotherUser = new User("+919876543211");
        anotherUser.setUsername("sairaj_music");

        userRepository.save(currentUser);
        userRepository.save(anotherUser);

        List<User> results =
                userRepository.findTop20ByUsernameContainingIgnoreCaseAndIdNot(
                        "sair", currentUser.getId()
                );

        assertEquals(1, results.size());
        assertEquals("sairaj_music", results.get(0).getUsername());
    }

    @Test
    void shouldReturnMaximumTwentyUsers() {

        for (int i = 1; i <= 25; i++) {
            User user = new User("+919876543" + String.format("%03d", i));
            user.setUsername("sairaj_" + i);

            userRepository.save(user);
        }

        List<User> results =
                userRepository.findTop20ByUsernameContainingIgnoreCaseAndIdNot(
                        "sairaj", 999L
                );

        assertEquals(20, results.size());
    }
}

