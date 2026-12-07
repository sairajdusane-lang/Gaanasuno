package com.music_ingestion_service.demo.controller;

import com.music_ingestion_service.demo.dto.extrernal.MusicBrainzAlbumSearchResponse;
import com.music_ingestion_service.demo.dto.extrernal.MusicBrainzArtistSearchResponse;
import com.music_ingestion_service.demo.dto.extrernal.MusicBrainzReleaseDetailsResponse;
import com.music_ingestion_service.demo.dto.response.AlbumPreviewResponse;
import com.music_ingestion_service.demo.dto.response.ExternalAlbumResponse;
import com.music_ingestion_service.demo.dto.response.ExternalArtistResponse;
import com.music_ingestion_service.demo.dto.response.ExternalSongResponse;
import com.music_ingestion_service.demo.service.external.AlbumMappingService;
import com.music_ingestion_service.demo.service.external.ArtistMappingService;
import com.music_ingestion_service.demo.service.external.MusicBrainzService;
import com.music_ingestion_service.demo.service.external.SongMappingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ingestion/test")
public class MusicBrainzTestController {

    private final MusicBrainzService musicBrainzService;
    private final ArtistMappingService artistMappingService;
    private final AlbumMappingService albumMappingService;
    private final SongMappingService songMappingService;

    public MusicBrainzTestController(MusicBrainzService musicBrainzService, ArtistMappingService artistMappingService, AlbumMappingService albumMappingService, SongMappingService songMappingService) {
        this.musicBrainzService = musicBrainzService;
        this.artistMappingService = artistMappingService;
        this.albumMappingService = albumMappingService;
        this.songMappingService = songMappingService;
    }

    @GetMapping("/artists")
    public ResponseEntity<List<ExternalArtistResponse>> searchArtists(
            @RequestParam String query) {

        MusicBrainzArtistSearchResponse response =
                musicBrainzService.searchArtists(query);

        return ResponseEntity.ok(
                artistMappingService.mapArtists(response)
        );
    }

    @GetMapping("/albums")
    public ResponseEntity<List<ExternalAlbumResponse>> searchAlbums(
            @RequestParam String query) {

        MusicBrainzAlbumSearchResponse response =
                musicBrainzService.searchAlbums(query);

        return ResponseEntity.ok(
                albumMappingService.mapAlbums(response)
        );
    }

    @GetMapping("/songs")
    public List<ExternalSongResponse> searchSongs(
            @RequestParam String query) {

        return songMappingService.mapSearchResults(
                musicBrainzService.searchSongs(query)
        );
    }

    @GetMapping("/albums/{releaseId}")
    public AlbumPreviewResponse getAlbumDetails(
            @PathVariable String releaseId
    ) {
        MusicBrainzReleaseDetailsResponse release =
                musicBrainzService.getAlbumDetails(releaseId);

        return albumMappingService.mapAlbumDetails(release);
    }
}
