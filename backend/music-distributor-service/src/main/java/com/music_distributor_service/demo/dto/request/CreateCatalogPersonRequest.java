package com.music_distributor_service.demo.dto.request;
import java.util.Set;

public record CreateCatalogPersonRequest(
        String name,
        String bio,
        String profileImageUrl,
        Set<String> roles
) {}

