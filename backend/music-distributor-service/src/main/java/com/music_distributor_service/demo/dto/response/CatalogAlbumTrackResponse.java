package com.music_distributor_service.demo.dto.response;


public record CatalogAlbumTrackResponse(
        Long id,
        Long songId,
        String songTitle,
        Integer durationSeconds,
        Integer trackNumber
) {}