package com.music_catalog_service.demo.dto.response;
import java.time.LocalDate;

public record ArtistAlbumResponse(
        Long albumId,
        String title,
        String coverImageUrl,
        LocalDate releaseDate,
        String language,
        String genre
) {}