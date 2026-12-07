package com.music_catalog_service.demo.dto.request;

import com.music_catalog_service.demo.enums.SongCreditRole;
import jakarta.validation.constraints.NotNull;

public record UpdateSongCreditRequest(

        @NotNull
        Long personId,

        @NotNull
        SongCreditRole role

) {}

