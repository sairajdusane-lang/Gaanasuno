package com.music_ingestion_service.demo.dto.request;

public record CatalogSongCreditRequest(
        Long personId,
        String role
) {}
