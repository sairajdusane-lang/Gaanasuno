package com.music_distributor_service.demo.dto.request;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record ResolveArtistCreditRequest(

        @NotNull(message = "Catalog person ID is required")
        @Positive(message = "Catalog person ID must be positive")
        Long catalogPersonId

) {}
