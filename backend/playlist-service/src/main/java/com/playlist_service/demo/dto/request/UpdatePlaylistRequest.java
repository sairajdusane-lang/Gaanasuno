package com.playlist_service.demo.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdatePlaylistRequest(

        @NotBlank(message = "Playlist name is required")
        @Size(max = 100, message = "Playlist name cannot exceed 100 characters")
        String name,

        @Size(max = 500, message = "Description cannot exceed 500 characters")
        String description,

        boolean isPublic

) {}