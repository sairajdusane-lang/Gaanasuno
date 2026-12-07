package com.music_ingestion_service.demo.dto.request;
import java.time.LocalDate;
import java.util.List;

public record CatalogCreateSongRequest(
        String title,
        String description,
        Integer durationSeconds,
        LocalDate releaseDate,
        String language,
        String genre,
        List<CatalogSongCreditRequest> credits
) {}