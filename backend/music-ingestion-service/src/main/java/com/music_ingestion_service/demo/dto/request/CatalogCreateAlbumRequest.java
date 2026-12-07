package com.music_ingestion_service.demo.dto.request;

import java.time.LocalDate;

public record CatalogCreateAlbumRequest(
        String title,
        String description,
        String coverImageUrl,
        LocalDate releaseDate,
        String language,
        String genre
) {}
