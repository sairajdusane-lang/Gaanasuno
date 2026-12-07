
package com.music_distributor_service.demo.dto.request;

import com.music_distributor_service.demo.enums.DistributorType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record DistributorRegistrationRequest(

        @NotNull
        DistributorType distributorType,

        @NotBlank
        @Size(max = 150)
        String businessName,

        @NotBlank
        @Size(max = 150)
        String contactPersonName,

        @NotBlank
        @Email
        @Size(max = 150)
        String contactEmail,

        @NotBlank
        @Pattern(regexp = "^\\+?[0-9]{10,15}$")
        String contactPhone,

        @NotBlank
        @Size(max = 100)
        String country,

        @Size(max = 500)
        String address,

        @Size(max = 100)
        String websiteUrl

) {}
