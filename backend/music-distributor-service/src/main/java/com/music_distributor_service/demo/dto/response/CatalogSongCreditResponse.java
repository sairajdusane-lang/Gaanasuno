package com.music_distributor_service.demo.dto.response;
import com.music_distributor_service.demo.enums.TrackArtistCreditRole;

public record CatalogSongCreditResponse(
        Long id,
        Long personId,
        TrackArtistCreditRole role
) {}
