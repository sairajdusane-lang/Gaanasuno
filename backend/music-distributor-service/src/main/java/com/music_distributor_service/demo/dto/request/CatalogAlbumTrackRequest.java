package com.music_distributor_service.demo.dto.request;

public record CatalogAlbumTrackRequest(
        Long songId,
        Integer trackNumber
) {}
