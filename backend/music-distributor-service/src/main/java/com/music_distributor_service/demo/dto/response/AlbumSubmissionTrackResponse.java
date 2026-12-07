package com.music_distributor_service.demo.dto.response;

public record AlbumSubmissionTrackResponse(
        Long trackId,
        String title,
        Integer trackNumber
) {}