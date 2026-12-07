
package com.playlist_service.demo.dto.response;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record CatalogAlbumResponse(
        Long id,
        String title,
        String description,
        String coverImageUrl,
        LocalDate releaseDate,
        String language,
        String genre,
        String status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
