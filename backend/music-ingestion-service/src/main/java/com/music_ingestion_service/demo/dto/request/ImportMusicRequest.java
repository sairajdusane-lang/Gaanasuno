package com.music_ingestion_service.demo.dto.request;

import jakarta.validation.constraints.NotBlank;

public record ImportMusicRequest(

        @NotBlank
        String musicBrainzReleaseId

) {}
