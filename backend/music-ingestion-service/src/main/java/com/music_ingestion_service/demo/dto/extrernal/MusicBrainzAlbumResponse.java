package com.music_ingestion_service.demo.dto.extrernal;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record MusicBrainzAlbumResponse(
        String id,
        String title,
        String date,
        String country,
        Integer score,
        Integer trackCount
) {
}
