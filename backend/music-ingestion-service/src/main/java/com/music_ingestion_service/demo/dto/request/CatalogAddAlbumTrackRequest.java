package com.music_ingestion_service.demo.dto.request;


public record CatalogAddAlbumTrackRequest(
        Long songId,
        Integer trackNumber
) {}