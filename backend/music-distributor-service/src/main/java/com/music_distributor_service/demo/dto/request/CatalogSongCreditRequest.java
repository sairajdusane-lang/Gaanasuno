package com.music_distributor_service.demo.dto.request;

import com.music_distributor_service.demo.enums.TrackArtistCreditRole;

public record CatalogSongCreditRequest(
        Long personId,
        TrackArtistCreditRole role
) {}
