package com.music_distributor_service.demo.dto.request;
import com.music_distributor_service.demo.enums.MusicGenre;
import com.music_distributor_service.demo.enums.MusicLanguage;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record UpdateAlbumSubmissionRequest(

        @NotBlank(message = "Album title is required")
        @Size(max = 200)
        String title,

        String description,

        String coverImageUrl,

        LocalDate releaseDate,

        MusicLanguage language,

        MusicGenre genre

) {}
