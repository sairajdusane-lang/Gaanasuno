package com.music_ingestion_service.demo.dto.extrernal;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;


import com.fasterxml.jackson.annotation.JsonProperty;


@JsonIgnoreProperties(ignoreUnknown = true)
public record MusicBrainzReleaseDetailsResponse(
        String id,
        String title,
        String date,
        String country,

        @JsonProperty("artist-credit")
        List<MusicBrainzArtistCredit> artistCredit,

        List<MusicBrainzMedia> media
) {}
