package com.music_distributor_service.demo.dto.request;
import com.music_distributor_service.demo.enums.TrackArtistCreditRole;
import jakarta.validation.constraints.NotNull;

public record UpdateSongCreditRequest(
        @NotNull Long personId,
        @NotNull TrackArtistCreditRole role
) {}

