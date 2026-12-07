package com.music_distributor_service.demo.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record CreateAlbumSubmissionRequest(

        @NotNull
        @Valid
        AlbumSubmissionRequest album,

        @NotEmpty(message = "At least one track is required")
        List<@Valid TrackSubmissionRequest> tracks

) {}

