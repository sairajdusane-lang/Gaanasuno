package com.music_ingestion_service.demo.dto.response;
import java.time.LocalDate;

public record CatalogAlbumResponse(
        Long id,
        String title,
        LocalDate releaseDate,
        String status
) {}