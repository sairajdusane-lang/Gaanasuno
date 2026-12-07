package com.music_ingestion_service.demo.dto.response;
import java.time.LocalDateTime;

import com.music_ingestion_service.demo.enums.ImportStatus;
public record ImportHistoryResponse(
        Long id,
        String musicBrainzReleaseId,
        ImportStatus status,
        Long catalogAlbumId,
        String message,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
