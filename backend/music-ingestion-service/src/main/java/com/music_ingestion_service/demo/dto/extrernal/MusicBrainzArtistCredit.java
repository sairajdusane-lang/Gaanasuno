package com.music_ingestion_service.demo.dto.extrernal;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record MusicBrainzArtistCredit(
        String name,
        MusicBrainzArtist artist
) {}
