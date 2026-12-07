package com.music_catalog_service.demo.dto.request;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record UpdateAlbumTrackRequest(

        @NotNull
        @Positive
        Integer trackNumber

) {}

