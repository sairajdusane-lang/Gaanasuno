package com.playlist_service.demo.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record AddSongToPlaylistRequest(

        @NotNull(message = "Song ID is required")
        @Positive(message = "Song ID must be positive")
        Long songId

) {}