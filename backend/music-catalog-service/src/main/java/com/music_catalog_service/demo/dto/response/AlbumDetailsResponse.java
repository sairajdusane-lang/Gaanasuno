package com.music_catalog_service.demo.dto.response;
import java.time.LocalDate;
import java.util.List;

public record AlbumDetailsResponse(

        Long id,
        String title,
        String description,
        String coverImageUrl,
        LocalDate releaseDate,
        String language,
        String genre,
        List<AlbumTrackResponse> tracks

) {}

