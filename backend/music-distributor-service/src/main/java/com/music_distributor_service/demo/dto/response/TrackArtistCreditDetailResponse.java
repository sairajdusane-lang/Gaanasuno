package com.music_distributor_service.demo.dto.response;

import com.music_distributor_service.demo.enums.TrackArtistCreditRole;

public record TrackArtistCreditDetailResponse(
        Long creditId,
        String artistName,
        TrackArtistCreditRole role,
        Long catalogPersonId,
        boolean resolved
) {}