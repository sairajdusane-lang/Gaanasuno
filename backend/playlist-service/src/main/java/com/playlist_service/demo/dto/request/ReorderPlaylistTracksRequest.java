package com.playlist_service.demo.dto.request;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.util.List;

public record ReorderPlaylistTracksRequest(

        @NotEmpty(message = "Track order cannot be empty")
        List<@NotNull @Positive Long> playlistTrackIds

) {}