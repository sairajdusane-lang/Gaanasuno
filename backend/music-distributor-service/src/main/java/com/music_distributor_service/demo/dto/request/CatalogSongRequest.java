package com.music_distributor_service.demo.dto.request;

import com.music_distributor_service.demo.enums.MusicGenre;
import com.music_distributor_service.demo.enums.MusicLanguage;

import java.time.LocalDate;
import java.util.List;

public record CatalogSongRequest(
        String title,
        String description,
        Integer durationSeconds,
        LocalDate releaseDate,
        MusicLanguage language,
        MusicGenre genre,
        String coverImageUrl,
        List<CatalogSongCreditRequest> credits
) {}