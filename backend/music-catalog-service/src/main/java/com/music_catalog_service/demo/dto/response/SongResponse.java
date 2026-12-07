package com.music_catalog_service.demo.dto.response;

import com.music_catalog_service.demo.enums.SongStatus;
import com.music_catalog_service.demo.enums.MusicGenre;
import com.music_catalog_service.demo.enums.MusicLanguage;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record SongResponse(

        Long id,
        String title,
        String description,
        Integer durationSeconds,
        LocalDate releaseDate,
        MusicLanguage language,
        MusicGenre genre,
        String coverImageUrl,
        SongStatus status,
        List<SongCreditResponse> credits,
        LocalDateTime createdAt,
        LocalDateTime updatedAt

) {}