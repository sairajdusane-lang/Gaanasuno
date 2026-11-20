package com.gaanasuno.demo.user.profile.dto;

public record UserProfileResponse(
        Long id,
        String name,
        String username,
        long followersCount,
        long followingCount,
        boolean followedByMe
) {}