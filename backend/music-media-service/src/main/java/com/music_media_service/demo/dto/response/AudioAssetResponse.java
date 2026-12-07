package com.music_media_service.demo.dto.response;

import java.time.LocalDateTime;

public record AudioAssetResponse(
        Long id,
        Long songId,
        String originalFileName,
        String storageProvider,
        String storagePath,
        String contentType,
        Long fileSizeBytes,
        Long durationSeconds,
        String status,
        LocalDateTime createdAt
) {}
