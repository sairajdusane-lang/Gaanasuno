package com.gaanasuno.demo.user.follow.dto;

public record UserSummaryResponse(
        Long id,
        String name,
        boolean followedByMe
) {}