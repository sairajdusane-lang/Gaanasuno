package com.playlist_service.demo.controller;
import com.playlist_service.demo.dto.request.AddAlbumToPlaylistRequest;
import com.playlist_service.demo.dto.request.AddSongToPlaylistRequest;
import com.playlist_service.demo.dto.request.CreatePlaylistRequest;
import com.playlist_service.demo.dto.request.ReorderPlaylistTracksRequest;
import com.playlist_service.demo.dto.request.UpdatePlaylistRequest;
import com.playlist_service.demo.dto.response.PlaylistDetailResponse;
import com.playlist_service.demo.dto.response.PlaylistResponse;
import com.playlist_service.demo.service.PlaylistService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/playlists")
public class PlaylistController {

    private final PlaylistService playlistService;

    public PlaylistController(PlaylistService playlistService) {
        this.playlistService = playlistService;
    }

    private Long getAuthenticatedUserId() {
        return Long.parseLong(
                SecurityContextHolder.getContext()
                        .getAuthentication()
                        .getName()
        );
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PlaylistResponse createPlaylist(
            @Valid @RequestBody CreatePlaylistRequest request
    ) {
        return playlistService.createPlaylist(
                getAuthenticatedUserId(),
                request
        );
    }

    @GetMapping
    public List<PlaylistResponse> getMyPlaylists() {
        return playlistService.getMyPlaylists(
                getAuthenticatedUserId()
        );
    }

    @GetMapping("/{playlistId}")
    public PlaylistDetailResponse getPlaylistDetails(
            @PathVariable Long playlistId
    ) {
        return playlistService.getPlaylistDetails(
                getAuthenticatedUserId(),
                playlistId
        );
    }

    @PutMapping("/{playlistId}")
    public PlaylistResponse updatePlaylist(
            @PathVariable Long playlistId,
            @Valid @RequestBody UpdatePlaylistRequest request
    ) {
        return playlistService.updatePlaylist(
                getAuthenticatedUserId(),
                playlistId,
                request
        );
    }

    @DeleteMapping("/{playlistId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePlaylist(
            @PathVariable Long playlistId
    ) {
        playlistService.deletePlaylist(
                getAuthenticatedUserId(),
                playlistId
        );
    }

    @PostMapping("/{playlistId}/songs")
    public PlaylistResponse addSong(
            @PathVariable Long playlistId,
            @Valid @RequestBody AddSongToPlaylistRequest request
    ) {
        return playlistService.addSongToPlaylist(
                getAuthenticatedUserId(),
                playlistId,
                request.songId()
        );
    }

    @PostMapping("/{playlistId}/albums")
    public PlaylistResponse addAlbum(
            @PathVariable Long playlistId,
            @Valid @RequestBody AddAlbumToPlaylistRequest request
    ) {
        return playlistService.addAlbumToPlaylist(
                getAuthenticatedUserId(),
                playlistId,
                request.albumId()
        );
    }

    @DeleteMapping("/{playlistId}/tracks/{playlistTrackId}")
    public PlaylistResponse removeSong(
            @PathVariable Long playlistId,
            @PathVariable Long playlistTrackId
    ) {
        return playlistService.removeSongFromPlaylist(
                getAuthenticatedUserId(),
                playlistId,
                playlistTrackId
        );
    }

    @PutMapping("/{playlistId}/tracks/reorder")
    public void reorderTracks(
            @PathVariable Long playlistId,
            @Valid @RequestBody ReorderPlaylistTracksRequest request
    ) {
        playlistService.reorderPlaylistTracks(
                getAuthenticatedUserId(),
                playlistId,
                request
        );
    }
}
