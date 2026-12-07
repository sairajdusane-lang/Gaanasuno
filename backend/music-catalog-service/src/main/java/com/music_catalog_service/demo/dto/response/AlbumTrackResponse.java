
package com.music_catalog_service.demo.dto.response;

import java.util.List;

public record AlbumTrackResponse(
        Long id,
        Long songId,
        String songTitle,
        Integer durationSeconds,
        Integer trackNumber,
        List<SongCreditResponse> credits
) {}
