package com.music_catalog_service.demo.dto.request;

import com.music_catalog_service.demo.enums.MusicGenre;
import com.music_catalog_service.demo.enums.MusicLanguage;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

public record CreateSongRequest(

        @NotBlank(message = "Song title is required")
        @Size(max = 200)
        String title,

        String description,

        @Positive(message = "Duration must be greater than zero")
        Integer durationSeconds,

        LocalDate releaseDate,

        MusicLanguage language,

        MusicGenre genre,

        @Size(max = 1000)
        String coverImageUrl,

        @Valid
        List<SongCreditRequest> credits

) {}