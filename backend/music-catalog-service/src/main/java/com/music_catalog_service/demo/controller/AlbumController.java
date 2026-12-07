package com.music_catalog_service.demo.controller;
import com.music_catalog_service.demo.dto.request.CreateAlbumRequest;
import com.music_catalog_service.demo.dto.response.AlbumResponse;
import com.music_catalog_service.demo.service.AlbumService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/catalog/albums")
public class AlbumController {

    private final AlbumService albumService;

    public AlbumController(AlbumService albumService) {
        this.albumService = albumService;
    }

    @PostMapping
    public ResponseEntity<AlbumResponse> createAlbum(
            @Valid @RequestBody CreateAlbumRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(albumService.createAlbum(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AlbumResponse> getAlbumById(
            @PathVariable Long id) {

        return ResponseEntity.ok(albumService.getAlbumById(id));
    }

    @GetMapping
    public ResponseEntity<List<AlbumResponse>> getAllAlbums() {

        return ResponseEntity.ok(albumService.getAllAlbums());
    }

    @GetMapping("/search")
    public ResponseEntity<List<AlbumResponse>> searchAlbums(
            @RequestParam(required = false) String title) {

        return ResponseEntity.ok(albumService.searchAlbums(title));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AlbumResponse> updateAlbum(
            @PathVariable Long id,
            @Valid @RequestBody CreateAlbumRequest request) {

        return ResponseEntity.ok(
                albumService.updateAlbum(id, request)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAlbum(@PathVariable Long id) {

        albumService.deleteAlbum(id);

        return ResponseEntity.noContent().build();
    }

    @PostMapping("/publish")
    public ResponseEntity<AlbumResponse> createPublishedAlbum(
            @Valid @RequestBody CreateAlbumRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(albumService.createPublishedAlbum(request));
    }
}

