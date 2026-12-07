package com.music_distributor_service.demo.dto.response;
import com.music_distributor_service.demo.enums.DistributorStatus;

public record VerifyDistributorOtpResponse(

        Long registrationId,
        boolean verified,
        DistributorStatus status,
        String message

) {}
