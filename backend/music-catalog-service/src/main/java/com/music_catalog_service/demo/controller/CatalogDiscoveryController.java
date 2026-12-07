
package com.music_catalog_service.demo.controller;

import com.music_catalog_service.demo.dto.response.*;
import com.music_catalog_service.demo.enums.MusicGenre;
import com.music_catalog_service.demo.enums.MusicLanguage;
import com.music_catalog_service.demo.service.CatalogDiscoveryService;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/catalog/discover")
public class CatalogDiscoveryController {

    private final CatalogDiscoveryService discoveryService;

    public CatalogDiscoveryController(
            CatalogDiscoveryService discoveryService) {
        this.discoveryService = discoveryService;
    }

    // Browse published songs with optional filters and pagination
    @GetMapping("/songs")
    public ResponseEntity<Page<SongResponse>> getPublishedSongs(
            @RequestParam(required = false) MusicGenre genre,
            @RequestParam(required = false) MusicLanguage language,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "releaseDate") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {

        return ResponseEntity.ok(
                discoveryService.getPublishedSongs(
                        genre, language, page, size, sortBy, direction));
    }

    // Search published songs with pagination
    @GetMapping("/songs/search")
    public ResponseEntity<Page<SongResponse>> searchPublishedSongs(
            @RequestParam String title,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "releaseDate") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {

        return ResponseEntity.ok(
                discoveryService.searchPublishedSongs(
                        title, page, size, sortBy, direction));
    }

    // Browse published albums with optional filters and pagination
    @GetMapping("/albums")
    public ResponseEntity<Page<AlbumResponse>> getPublishedAlbums(
            @RequestParam(required = false) MusicGenre genre,
            @RequestParam(required = false) MusicLanguage language,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "releaseDate") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {

        return ResponseEntity.ok(
                discoveryService.getPublishedAlbums(
                        genre, language, page, size, sortBy, direction));
    }

    // Get published album details with complete tracklist
    @GetMapping("/albums/{albumId}")
    public ResponseEntity<AlbumDetailsResponse> getAlbumDetails(
            @PathVariable Long albumId) {

        return ResponseEntity.ok(
                discoveryService.getPublishedAlbumDetails(albumId));
    }

    // Get artist profile and published music credits
    @GetMapping("/people/{personId}")
    public ResponseEntity<PersonMusicResponse> getPersonMusic(
            @PathVariable Long personId) {

        return ResponseEntity.ok(
                discoveryService.getPersonMusic(personId));
    }


    @GetMapping("/albums/{albumId}/edit")
    public ResponseEntity<AlbumDetailsResponse> getAlbumDetailsForEditing(
            @PathVariable Long albumId
    ) {
        return ResponseEntity.ok(
                discoveryService.getAlbumDetailsForEditing(albumId)
        );
    }

}
