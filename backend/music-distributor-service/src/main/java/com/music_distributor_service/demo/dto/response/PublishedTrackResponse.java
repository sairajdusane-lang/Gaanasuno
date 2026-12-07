package com.music_distributor_service.demo.dto.response;

public record PublishedTrackResponse(
        Long submissionTrackId,
        Long catalogSongId,
        String title,
        Integer trackNumber
) {}
