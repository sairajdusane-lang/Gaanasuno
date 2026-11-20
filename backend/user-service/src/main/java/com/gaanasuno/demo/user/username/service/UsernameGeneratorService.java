package com.gaanasuno.demo.user.username.service;

import com.gaanasuno.demo.user.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;

@Service
public class UsernameGeneratorService {

    private static final String PREFIX = "user_";
    private static final String CHARACTERS =
            "abcdefghijklmnopqrstuvwxyz0123456789";

    private static final int SUFFIX_LENGTH = 6;
    private static final int MAX_ATTEMPTS = 10;

    private final UserRepository userRepository;
    private final SecureRandom secureRandom = new SecureRandom();

    public UsernameGeneratorService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public String generateUsername() {

        for (int attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {

            StringBuilder suffix = new StringBuilder();

            for (int i = 0; i < SUFFIX_LENGTH; i++) {
                int index = secureRandom.nextInt(CHARACTERS.length());
                suffix.append(CHARACTERS.charAt(index));
            }

            String username = PREFIX + suffix;

            if (!userRepository.existsByUsername(username)) {
                return username;
            }
        }

        throw new IllegalStateException(
                "Unable to generate a unique username. Please try again."
        );
    }
}

