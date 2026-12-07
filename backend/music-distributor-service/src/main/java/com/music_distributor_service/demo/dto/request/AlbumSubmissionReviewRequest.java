package com.music_distributor_service.demo.dto.request;
import com.music_distributor_service.demo.enums.DistributorReviewDecision;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AlbumSubmissionReviewRequest(

        @NotNull(message = "Review decision is required")
        DistributorReviewDecision decision,

        @Size(max = 1000, message = "Rejection reason cannot exceed 1000 characters")
        String rejectionReason

) {}