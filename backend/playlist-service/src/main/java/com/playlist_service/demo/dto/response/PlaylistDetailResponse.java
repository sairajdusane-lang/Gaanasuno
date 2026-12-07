package com.playlist_service.demo.dto.response;

import java.time.LocalDateTime;
import java.util.List;

public record PlaylistDetailResponse(

        Long playlistId,
        Long userId,
        String name,
        String description,
        boolean isPublic,
        Integer totalSongs,
        Long totalDurationSeconds,
        List<PlaylistTrackResponse> tracks,
        LocalDateTime createdAt,
        LocalDateTime updatedAt

) {}