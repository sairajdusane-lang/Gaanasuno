package com.music_distributor_service.demo.dto.response;

import java.time.LocalDateTime;
import java.util.List;

public record AlbumPublishingResponse(
        Long submissionId,
        Long catalogAlbumId,
        String albumTitle,
        String status,
        List<PublishedTrackResponse> tracks,
        LocalDateTime publishedAt,
        String message
) {}
