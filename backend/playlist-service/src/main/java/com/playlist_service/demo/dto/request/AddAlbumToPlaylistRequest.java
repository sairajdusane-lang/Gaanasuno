package com.playlist_service.demo.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record AddAlbumToPlaylistRequest(

        @NotNull(message = "Album ID is required")
        @Positive(message = "Album ID must be positive")
        Long albumId

) {}