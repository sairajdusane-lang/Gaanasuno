package com.music_ingestion_service.demo.dto.response;


public record CatalogSongResponse(
        Long id,
        String title,
        String status
) {}
