package com.music_distributor_service.demo.dto.request;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record UpdateSubmissionTrackRequest(

        @NotBlank(message = "Track title is required")
        @Size(max = 200)
        String title,

        @Positive(message = "Track number must be positive")
        Integer trackNumber,

        @Positive(message = "Duration must be positive")
        Integer durationSeconds,

        String isrc,

        String coverImageUrl

) {}

