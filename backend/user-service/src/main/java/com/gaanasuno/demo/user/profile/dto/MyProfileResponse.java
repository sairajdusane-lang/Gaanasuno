package com.gaanasuno.demo.user.profile.dto;

import com.gaanasuno.demo.user.preference.dto.UserPreferenceResponse;

public record MyProfileResponse(
        Long id,
        String name,
        String username,
        String phoneNumber,
        String email,
        long followersCount,
        long followingCount,
        UserPreferenceResponse preferences
) {}