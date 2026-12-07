package com.music_ingestion_service.demo.dto.response;

public record ExternalArtistResponse(
        String musicBrainzId,
        String name,
        String disambiguation,
        String country
) {}
