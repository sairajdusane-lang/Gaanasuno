
package com.music_distributor_service.demo.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record DistributorProfileUpdateRequest(

        @Size(max = 150)
        String businessName,

        @Size(max = 150)
        String contactPersonName,

        @Email
        @Size(max = 150)
        String contactEmail,

        @Pattern(regexp = "^\\+?[0-9]{10,15}$")
        String contactPhone,

        @Size(max = 100)
        String country,

        @Size(max = 500)
        String address,

        @Size(max = 100)
        String websiteUrl

) {}
