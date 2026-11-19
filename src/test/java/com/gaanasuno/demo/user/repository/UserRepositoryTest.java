package com.gaanasuno.demo.user.repository;

import com.gaanasuno.demo.user.model.User;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.test.context.ActiveProfiles;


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

}

