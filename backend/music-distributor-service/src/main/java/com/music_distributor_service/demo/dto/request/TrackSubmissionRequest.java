package com.music_distributor_service.demo.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.util.List;

public record TrackSubmissionRequest(

        @NotBlank(message = "Track title is required")
        @Size(max = 200)
        String title,

        @NotNull(message = "Track number is required")
        @Positive(message = "Track number must be positive")
        Integer trackNumber,

        @Positive(message = "Duration must be positive")
        Long durationSeconds,

        @Size(max = 500)
        String isrc,

        @Size(max = 1000)
        String coverImageUrl,

        @NotEmpty(message = "At least one artist credit is required")
        List<@Valid TrackArtistCreditRequest> artistCredits

) {}