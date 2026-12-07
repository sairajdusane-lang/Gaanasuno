package com.music_distributor_service.demo.dto.response;

import java.util.List;

public record CatalogSongResponse(
        Long id,
        String title,
        List<CatalogSongCreditResponse> credits
) {}
