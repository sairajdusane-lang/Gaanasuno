package com.music_distributor_service.demo.dto.request;


import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;


import com.music_distributor_service.demo.enums.TrackArtistCreditRole;

public record TrackArtistCreditRequest(

        @NotBlank(message = "Artist name is required")
        @Size(max = 150)
        String artistName,

        @NotNull(message = "Credit role is required")
        TrackArtistCreditRole role

) {}