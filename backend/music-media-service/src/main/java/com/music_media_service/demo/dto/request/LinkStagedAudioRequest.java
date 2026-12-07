package com.music_media_service.demo.dto.request;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record LinkStagedAudioRequest(

        @NotNull
        @Positive
        Long submissionId,

        @NotNull
        @Positive
        Long submissionTrackId,

        @NotNull
        @Positive
        Long songId

) {}