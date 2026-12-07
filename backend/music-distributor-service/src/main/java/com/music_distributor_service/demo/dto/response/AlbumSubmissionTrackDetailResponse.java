package com.music_distributor_service.demo.dto.response;

import java.util.List;

public record AlbumSubmissionTrackDetailResponse(

        Long trackId,
        String title,
        Integer trackNumber,
        Long durationSeconds,
        String isrc,
        String coverImageUrl,
        List<TrackArtistCreditDetailResponse> artistCredits

) {}