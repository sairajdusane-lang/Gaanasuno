
package com.gaanasuno.demo.user.profile.service;

import com.gaanasuno.demo.user.follow.repository.UserFollowRepository;
import com.gaanasuno.demo.user.model.User;
import com.gaanasuno.demo.user.preference.dto.UserPreferenceResponse;
import com.gaanasuno.demo.user.preference.repository.UserPreferenceRepository;
import com.gaanasuno.demo.user.profile.dto.MyProfileResponse;
import com.gaanasuno.demo.user.profile.dto.UserProfileResponse;
import com.gaanasuno.demo.user.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class ProfileService {

    private final UserRepository userRepository;
    private final UserFollowRepository userFollowRepository;
    private final UserPreferenceRepository userPreferenceRepository;

    public ProfileService(
            UserRepository userRepository,
            UserFollowRepository userFollowRepository,
            UserPreferenceRepository userPreferenceRepository
    ) {
        this.userRepository = userRepository;
        this.userFollowRepository = userFollowRepository;
        this.userPreferenceRepository = userPreferenceRepository;
    }

    public UserProfileResponse getPublicProfile(Long userId, Long currentUserId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        long followersCount =
                userFollowRepository.countByFollowing_Id(userId);

        long followingCount =
                userFollowRepository.countByFollower_Id(userId);

        boolean followedByMe =
                userFollowRepository.existsByFollower_IdAndFollowing_Id(
                        currentUserId, userId
                );

        return new UserProfileResponse(
                user.getId(),
                user.getName(),
                user.getUsername(),
                followersCount,
                followingCount,
                followedByMe
        );
    }

    public MyProfileResponse getMyProfile(Long currentUserId) {

        User user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        long followersCount =
                userFollowRepository.countByFollowing_Id(currentUserId);

        long followingCount =
                userFollowRepository.countByFollower_Id(currentUserId);

        UserPreferenceResponse preferences =
                userPreferenceRepository.findByUserId(currentUserId)
                        .map(preference -> new UserPreferenceResponse(
                                preference.getPreferredLanguages(),
                                preference.getFavouriteGenres()
                        ))
                        .orElse(null);

        return new MyProfileResponse(
                user.getId(),
                user.getName(),
                user.getUsername(),
                user.getPhoneNumber(),
                user.getEmail(),
                followersCount,
                followingCount,
                preferences
        );
    }
}
