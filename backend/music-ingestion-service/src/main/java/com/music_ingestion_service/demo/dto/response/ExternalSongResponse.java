package com.music_ingestion_service.demo.dto.response;

public record ExternalSongResponse(
        String musicBrainzId,
        String title,
        Integer durationSeconds,
        Integer trackNumber,
        String artistName
) {}
