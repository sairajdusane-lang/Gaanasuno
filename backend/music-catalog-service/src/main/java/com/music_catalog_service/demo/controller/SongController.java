package com.music_catalog_service.demo.controller;
import com.music_catalog_service.demo.dto.request.AddSongCreditRequest;
import com.music_catalog_service.demo.dto.request.CreateSongRequest;
import com.music_catalog_service.demo.dto.request.UpdateSongCreditRequest;
import com.music_catalog_service.demo.dto.request.UpdateSongRequest;
import com.music_catalog_service.demo.dto.response.SongCreditResponse;
import com.music_catalog_service.demo.dto.response.SongResponse;
import com.music_catalog_service.demo.service.SongService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/catalog/songs")
public class SongController {

    private final SongService songService;

    public SongController(SongService songService) {
        this.songService = songService;
    }

    @PostMapping
    public ResponseEntity<SongResponse> createSong(
            @Valid @RequestBody CreateSongRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(songService.createSong(request));
    }

    @GetMapping
    public ResponseEntity<List<SongResponse>> getAllSongs() {
        return ResponseEntity.ok(songService.getAllSongs());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SongResponse> getSongById(@PathVariable Long id) {
        return ResponseEntity.ok(songService.getSongById(id));
    }

    @GetMapping("/search")
    public ResponseEntity<List<SongResponse>> searchSongs(
            @RequestParam String title) {
        return ResponseEntity.ok(songService.searchSongs(title));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SongResponse> updateSong(
            @PathVariable Long id,
            @Valid @RequestBody UpdateSongRequest request) {
        return ResponseEntity.ok(songService.updateSong(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSong(@PathVariable Long id) {
        songService.deleteSong(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/publish")
    public ResponseEntity<SongResponse> createPublishedSong(
            @Valid @RequestBody CreateSongRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(songService.createPublishedSong(request));
    }


    @PostMapping("/{songId}/credits")
    public ResponseEntity<SongCreditResponse> addSongCredit(
            @PathVariable Long songId,
            @Valid @RequestBody AddSongCreditRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(songService.addSongCredit(songId, request));
    }


    @PutMapping("/{songId}/credits/{creditId}")
    public ResponseEntity<SongCreditResponse> updateSongCredit(
            @PathVariable Long songId,
            @PathVariable Long creditId,
            @Valid @RequestBody UpdateSongCreditRequest request
    ) {
        return ResponseEntity.ok(
                songService.updateSongCredit(songId, creditId, request)
        );
    }


    @DeleteMapping("/{songId}/credits/{creditId}")
    public ResponseEntity<Void> removeSongCredit(
            @PathVariable Long songId,
            @PathVariable Long creditId
    ) {
        songService.removeSongCredit(songId, creditId);
        return ResponseEntity.noContent().build();
    }

}

