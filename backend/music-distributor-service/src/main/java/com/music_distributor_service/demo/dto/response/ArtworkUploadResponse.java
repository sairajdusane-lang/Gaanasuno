package com.music_distributor_service.demo.dto.response;

public record ArtworkUploadResponse(
        String fileName,
        String artworkUrl,
        String contentType,
        Long fileSizeBytes
) {}