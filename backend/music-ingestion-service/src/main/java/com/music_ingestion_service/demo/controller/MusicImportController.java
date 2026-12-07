package com.music_ingestion_service.demo.controller;

import com.music_ingestion_service.demo.dto.request.ImportMusicRequest;
import com.music_ingestion_service.demo.dto.response.ImportHistoryResponse;
import com.music_ingestion_service.demo.dto.response.ImportResponse;
import com.music_ingestion_service.demo.service.AlbumImportService;
import com.music_ingestion_service.demo.service.MusicImportService;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ingestion/imports")
public class MusicImportController {

    private final MusicImportService musicImportService;
    private final AlbumImportService albumImportService;

    public MusicImportController(
            MusicImportService musicImportService,
            AlbumImportService albumImportService) {

        this.musicImportService = musicImportService;
        this.albumImportService = albumImportService;
    }

    @PostMapping
    public ImportResponse createImport(
            @Valid @RequestBody ImportMusicRequest request) {

        // 1. Create or retrieve the import record.
        ImportResponse importResponse = musicImportService.createImport(
                request.musicBrainzReleaseId()
        );

        // 2. Execute the actual album import.
        albumImportService.importAlbum(
                request.musicBrainzReleaseId(),
                importResponse.id()
        );

        // 3. Return the final import status.
        return musicImportService.getImportResponse(
                importResponse.id()
        );
    }

    @GetMapping
    public List<ImportHistoryResponse> getImportHistory() {
        return musicImportService.getImportHistory();
    }
}