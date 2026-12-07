package com.music_ingestion_service.demo.dto.extrernal;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonProperty;


@JsonIgnoreProperties(ignoreUnknown = true)
public record MusicBrainzMedia(
        Integer position,

        @JsonProperty("track-count")
        Integer trackCount,

        List<MusicBrainzTrack> tracks
) {}
