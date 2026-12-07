package com.music_ingestion_service.demo.dto.response;
import java.time.LocalDateTime;
import java.util.Set;

public record CatalogPersonResponse(
        Long id,
        String name,
        String bio,
        String profileImageUrl,
        Set<String> roles,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
