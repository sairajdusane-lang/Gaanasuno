package com.music_catalog_service.demo.dto.request;
import com.music_catalog_service.demo.enums.PersonRole;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.Set;

public record CreatePersonRequest(

        @NotBlank(message = "Person name is required")
        @Size(max = 150, message = "Name cannot exceed 150 characters")
        String name,

        @Size(max = 2000, message = "Bio cannot exceed 2000 characters")
        String bio,

        String profileImageUrl,

        Set<PersonRole> roles

) {}

