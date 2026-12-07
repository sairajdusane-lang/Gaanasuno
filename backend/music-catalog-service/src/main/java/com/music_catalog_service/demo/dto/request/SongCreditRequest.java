package com.music_catalog_service.demo.dto.request;
import com.music_catalog_service.demo.enums.SongCreditRole;
import jakarta.validation.constraints.NotNull;

public record SongCreditRequest(

        @NotNull(message = "Person ID is required")
        Long personId,

        @NotNull(message = "Credit role is required")
        SongCreditRole role

) {}