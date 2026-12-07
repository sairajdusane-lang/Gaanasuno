package com.music_distributor_service.demo.dto.response;

import com.music_distributor_service.demo.enums.AlbumSubmissionStatus;

import java.time.LocalDateTime;
import java.util.List;

public record AlbumSubmissionResponse(

        Long submissionId,
        Long distributorId,
        String albumTitle,
        AlbumSubmissionStatus status,
        int totalTracks,
        LocalDateTime createdAt,
        List<AlbumSubmissionTrackResponse> tracks

) {}