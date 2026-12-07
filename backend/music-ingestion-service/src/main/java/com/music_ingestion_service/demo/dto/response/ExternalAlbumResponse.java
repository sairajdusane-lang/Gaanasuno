package com.music_ingestion_service.demo.dto.response;
import java.time.LocalDate;

public record ExternalAlbumResponse(
        String musicBrainzId,
        String title,
        String artistName,
        LocalDate releaseDate,
        String country,
        Integer trackCount,
        String coverArtUrl
) {}
