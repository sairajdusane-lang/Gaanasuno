
package com.music_distributor_service.demo.dto.request;

import com.music_distributor_service.demo.enums.DistributorReviewDecision;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record DistributorReviewRequest(

        @NotNull
        DistributorReviewDecision decision,

        @Size(max = 1000)
        String rejectionReason

) {}
