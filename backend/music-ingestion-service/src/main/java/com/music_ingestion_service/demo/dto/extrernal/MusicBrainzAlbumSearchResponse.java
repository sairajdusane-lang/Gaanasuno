package com.music_ingestion_service.demo.dto.extrernal;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record MusicBrainzAlbumSearchResponse(
        Integer count,
        Integer offset,
        List<MusicBrainzAlbumResponse> releases
) {
}
