package com.music_distributor_service.demo.dto.request;
import com.music_distributor_service.demo.enums.TrackArtistCreditRole;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateSubmissionArtistCreditRequest(

        @NotBlank(message = "Artist name is required")
        @Size(max = 200)
        String artistName,

        @NotNull(message = "Credit role is required")
        TrackArtistCreditRole role

) {}
