package com.music_media_service.demo.dto.request;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import org.springframework.web.multipart.MultipartFile;

public record StagedAudioUploadRequest(

        @NotNull
        @Positive
        Long submissionId,

        @NotNull
        @Positive
        Long submissionTrackId,

        @NotNull
        MultipartFile file,

        @Positive
        Long durationSeconds

) {}
