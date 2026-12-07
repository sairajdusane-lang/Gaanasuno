package com.music_distributor_service.demo.dto.response;

public record ExternalArtistResponse(
        String musicBrainzId,
        String name,
        String disambiguation,
        String country
) {}
