package com.music_ingestion_service.demo.dto.extrernal;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record MusicBrainzRecording(
        String id,
        String title,
        Integer length,

        @JsonProperty("artist-credit")
        List<MusicBrainzArtistCredit> artistCredit
) {}
