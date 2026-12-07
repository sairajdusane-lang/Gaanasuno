
package com.music_distributor_service.demo.dto.response;

import com.music_distributor_service.demo.enums.DistributorStatus;
import com.music_distributor_service.demo.enums.DistributorType;

import java.time.LocalDateTime;

public record DistributorProfileResponse(

        Long id,
        Long userId,
        DistributorType distributorType,
        String businessName,
        String contactPersonName,
        String contactEmail,
        String contactPhone,
        String country,
        String address,
        String websiteUrl,
        DistributorStatus status,
        String rejectionReason,
        LocalDateTime reviewedAt,
        LocalDateTime createdAt,
        LocalDateTime updatedAt

) {}
