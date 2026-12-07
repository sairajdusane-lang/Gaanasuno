
package com.playlist_service.demo.dto.response;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record CatalogSongResponse(
        Long id,
        String title,
        String description,
        Integer durationSeconds,
        LocalDate releaseDate,
        String language,
        String genre,
        String coverImageUrl,
        String status,
        List<SongCreditResponse> credits,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
