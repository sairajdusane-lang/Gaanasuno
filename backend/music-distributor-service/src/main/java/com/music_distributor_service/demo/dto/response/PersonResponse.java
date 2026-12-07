package com.music_distributor_service.demo.dto.response;
import java.time.LocalDateTime;
import java.util.Set;

public record PersonResponse(
        Long id,
        String name,
        String bio,
        String profileImageUrl,
        Set<String> roles,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}