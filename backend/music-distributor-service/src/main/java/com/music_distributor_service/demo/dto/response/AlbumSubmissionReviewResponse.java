package com.music_distributor_service.demo.dto.response;
import com.music_distributor_service.demo.enums.AlbumSubmissionStatus;
import java.time.LocalDateTime;

public record AlbumSubmissionReviewResponse(
        Long submissionId,
        AlbumSubmissionStatus status,
        String rejectionReason,
        LocalDateTime reviewedAt,
        String message
) {}
