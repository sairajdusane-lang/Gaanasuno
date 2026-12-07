package com.music_distributor_service.demo.dto.response;


public record AddSubmissionArtistCreditResponse(
        AlbumSubmissionDetailResponse submission,
        boolean artistResolved,
        boolean requiresManualCreation,
        String message
) {}

