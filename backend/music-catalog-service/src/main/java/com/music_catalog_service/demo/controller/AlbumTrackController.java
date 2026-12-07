package com.music_catalog_service.demo.controller;
import com.music_catalog_service.demo.dto.request.AddAlbumTrackRequest;
import com.music_catalog_service.demo.dto.request.UpdateAlbumTrackRequest;
import com.music_catalog_service.demo.dto.response.AlbumTrackResponse;
import com.music_catalog_service.demo.service.AlbumTrackService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/catalog/albums/{albumId}/tracks")
public class AlbumTrackController {

    private final AlbumTrackService albumTrackService;

    public AlbumTrackController(AlbumTrackService albumTrackService) {
        this.albumTrackService = albumTrackService;
    }

    @PostMapping
    public ResponseEntity<AlbumTrackResponse> addTrack(
            @PathVariable Long albumId,
            @Valid @RequestBody AddAlbumTrackRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(albumTrackService.addTrack(albumId, request));
    }

    @GetMapping
    public ResponseEntity<List<AlbumTrackResponse>> getAlbumTracks(
            @PathVariable Long albumId) {

        return ResponseEntity.ok(
                albumTrackService.getAlbumTracks(albumId));
    }

    @PutMapping("/{trackId}")
    public ResponseEntity<AlbumTrackResponse> updateTrack(
            @PathVariable Long albumId,
            @PathVariable Long trackId,
            @Valid @RequestBody UpdateAlbumTrackRequest request) {

        return ResponseEntity.ok(
                albumTrackService.updateTrack(albumId, trackId, request));
    }

    @DeleteMapping("/{trackId}")
    public ResponseEntity<Void> removeTrack(
            @PathVariable Long albumId,
            @PathVariable Long trackId) {

        albumTrackService.removeTrack(albumId, trackId);

        return ResponseEntity.noContent().build();
    }
}

