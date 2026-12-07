package com.music_ingestion_service.demo.dto.extrernal;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

@JsonIgnoreProperties(ignoreUnknown = true)
public record MusicBrainzRecordingResponse(
        String id,
        String title,

        @JsonProperty("length")
        Integer length,

        @JsonProperty("artist-credit")
        java.util.List<MusicBrainzArtistCreditResponse> artistCredit
) {
}
