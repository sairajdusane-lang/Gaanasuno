package com.music_ingestion_service.demo.dto.extrernal;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record MusicBrainzArtist(
        String id,
        String name
) {}
