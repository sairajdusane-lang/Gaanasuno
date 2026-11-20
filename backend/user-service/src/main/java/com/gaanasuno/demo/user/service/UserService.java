
package com.gaanasuno.demo.user.service;

import com.gaanasuno.demo.exception.UsernameAlreadyTakenException;
import com.gaanasuno.demo.user.dto.UpdateUserRequest;
import com.gaanasuno.demo.user.dto.UserResponse;
import com.gaanasuno.demo.user.model.User;
import com.gaanasuno.demo.user.repository.UserRepository;
import com.gaanasuno.demo.user.search.dto.UserSearchResponse;
import com.gaanasuno.demo.user.username.dto.UpdateUsernameRequest;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public UserResponse getCurrentUser(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found")
                );

        return mapToUserResponse(user);
    }

    public UserResponse updateCurrentUser(Long userId, UpdateUserRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found")
                );

        user.setName(request.name());

        User updatedUser = userRepository.save(user);

        return mapToUserResponse(updatedUser);
    }

    private UserResponse mapToUserResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getPhoneNumber(),
                user.getName(),
                user.getUsername(),
                user.getRole().name()
        );
    }

    public UserResponse updateUsername(Long userId, UpdateUsernameRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found")
                );

        boolean usernameTaken =
                userRepository.existsByUsernameAndIdNot(
                        request.username(),
                        userId
                );

        if (usernameTaken) {
            throw new UsernameAlreadyTakenException("Username is already taken");
        }

        user.setUsername(request.username());

        User updatedUser = userRepository.save(user);

        return mapToUserResponse(updatedUser);
    }

    public List<UserSearchResponse> searchUsers(String username, Long currentUserId) {

        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("Search username cannot be blank");
        }

        List<User> users =
                userRepository.findTop20ByUsernameContainingIgnoreCaseAndIdNot(
                        username.trim(),
                        currentUserId
                );

        return users.stream()
                .map(user -> new UserSearchResponse(
                        user.getId(),
                        user.getName(),
                        user.getUsername()
                ))
                .toList();
    }
}
