package com.music_ingestion_service.demo.dto.request;
import java.util.Set;

public record CatalogCreatePersonRequest(
        String name,
        String bio,
        String profileImageUrl,
        Set<String> roles
) {
}
