
package com.gaanasuno.demo.user.preference.service;

import com.gaanasuno.demo.exception.UserNotFoundException;
import com.gaanasuno.demo.user.model.User;
import com.gaanasuno.demo.user.preference.repository.UserPreferenceRepository;
import com.gaanasuno.demo.user.repository.UserRepository;
import com.gaanasuno.demo.user.preference.dto.UpdateUserPreferenceRequest;
import com.gaanasuno.demo.user.preference.dto.UserPreferenceResponse;
import com.gaanasuno.demo.user.preference.model.UserPreference;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserPreferenceService {

    private final UserPreferenceRepository preferenceRepository;
    private final UserRepository userRepository;

    public UserPreferenceService(
            UserPreferenceRepository preferenceRepository,
            UserRepository userRepository
    ) {
        this.preferenceRepository = preferenceRepository;
        this.userRepository = userRepository;
    }

    public void updatePreferences(Long userId, UpdateUserPreferenceRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new UserNotFoundException("User not found with id: " + userId));

        UserPreference preference = preferenceRepository.findByUserId(userId)
                .orElseGet(() -> {
                    UserPreference newPreference = new UserPreference(
                            request.preferredLanguages(),
                            request.favouriteGenres()
                    );
                    newPreference.setUser(user);
                    return newPreference;
                });

        preference.updatePreferredLanguages(request.preferredLanguages());
        preference.updateFavouriteGenres(request.favouriteGenres());

        preferenceRepository.save(preference);
    }

    public UserPreferenceResponse getPreferences(Long userId) {

        userRepository.findById(userId)
                .orElseThrow(() ->
                        new UserNotFoundException("User not found with id: " + userId));

        UserPreference preference = preferenceRepository.findByUserId(userId)
                .orElse(null);

        if (preference == null) {
            return new UserPreferenceResponse(
                    List.of(),
                    List.of()
            );
        }

        return new UserPreferenceResponse(
                preference.getPreferredLanguages(),
                preference.getFavouriteGenres()
        );
    }
}
