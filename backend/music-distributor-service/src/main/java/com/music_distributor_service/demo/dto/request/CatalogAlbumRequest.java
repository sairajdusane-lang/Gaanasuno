package com.music_distributor_service.demo.dto.request;
import com.music_distributor_service.demo.enums.MusicGenre;
import com.music_distributor_service.demo.enums.MusicLanguage;

import java.time.LocalDate;

public record CatalogAlbumRequest(
        String title,
        String description,
        String coverImageUrl,
        LocalDate releaseDate,
        MusicLanguage language,
        MusicGenre genre
) {}
