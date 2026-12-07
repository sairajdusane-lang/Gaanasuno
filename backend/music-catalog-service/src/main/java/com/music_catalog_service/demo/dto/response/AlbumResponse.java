package com.music_catalog_service.demo.dto.response;
import com.music_catalog_service.demo.enums.AlbumStatus;
import com.music_catalog_service.demo.enums.MusicGenre;
import com.music_catalog_service.demo.enums.MusicLanguage;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record AlbumResponse(

        Long id,
        String title,
        String description,
        String coverImageUrl,
        LocalDate releaseDate,
        MusicLanguage language,
        MusicGenre genre,
        AlbumStatus status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt

) {}
