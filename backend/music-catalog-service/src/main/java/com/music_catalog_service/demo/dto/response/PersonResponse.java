package com.music_catalog_service.demo.dto.response;
import com.music_catalog_service.demo.enums.PersonRole;

import java.time.LocalDateTime;
import java.util.Set;

public record PersonResponse(

        Long id,
        String name,
        String bio,
        String profileImageUrl,
        Set<PersonRole> roles,
        LocalDateTime createdAt,
        LocalDateTime updatedAt

) {}
