package com.music_ingestion_service.demo.dto.response;

import java.util.List;

public record AlbumPreviewResponse(
        String musicBrainzId,
        String title,
        String artistName,
        String releaseDate,
        String country,
        String coverArtUrl,
        List<ExternalSongResponse> tracks
) {}
