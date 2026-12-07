package com.playlist_service.demo.dto.response;

import java.time.LocalDateTime;

public record PlaylistResponse(

        Long playlistId,
        Long userId,
        String name,
        String description,
        boolean isPublic,
        Integer totalSongs,
        LocalDateTime createdAt,
        LocalDateTime updatedAt

) {}