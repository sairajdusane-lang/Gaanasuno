package com.music_distributor_service.demo.dto.response;
import com.music_distributor_service.demo.enums.DistributorStatus;

import java.time.LocalDateTime;

public record DistributorReviewResponse(

        Long registrationId,
        DistributorStatus status,
        String rejectionReason,
        LocalDateTime reviewedAt,
        String message

) {}


