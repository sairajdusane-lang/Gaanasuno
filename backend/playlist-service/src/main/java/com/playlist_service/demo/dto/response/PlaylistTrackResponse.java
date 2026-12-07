package com.playlist_service.demo.dto.response;

import java.time.LocalDateTime;
import java.util.List;

public record PlaylistTrackResponse(

        Long playlistTrackId,
        Long songId,
        String songTitle,
        String albumTitle,
        String coverImageUrl,
        List<String> artists,
        Integer durationSeconds,
        Integer trackOrder,
        LocalDateTime addedAt

) {}