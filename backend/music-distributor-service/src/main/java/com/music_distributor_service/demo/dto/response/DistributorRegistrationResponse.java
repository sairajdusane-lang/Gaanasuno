
package com.music_distributor_service.demo.dto.response;

import com.music_distributor_service.demo.enums.DistributorStatus;
import com.music_distributor_service.demo.enums.DistributorType;

import java.time.LocalDateTime;

public record DistributorRegistrationResponse(

        Long id,
        Long userId,
        DistributorType distributorType,
        String businessName,
        String contactPersonName,
        String contactEmail,
        String contactPhone,
        String country,
        DistributorStatus status,
        LocalDateTime createdAt

) {}
