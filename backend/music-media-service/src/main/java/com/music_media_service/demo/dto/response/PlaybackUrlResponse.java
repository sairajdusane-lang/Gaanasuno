package com.music_media_service.demo.dto.response;
import java.time.LocalDateTime;

public record PlaybackUrlResponse(
        Long audioAssetId,
        Long songId,
        String playbackUrl,
        LocalDateTime expiresAt
) {}
