package com.playlist_service.demo.service;
import com.playlist_service.demo.dto.request.CreatePlaylistRequest;
import com.playlist_service.demo.dto.request.ReorderPlaylistTracksRequest;
import com.playlist_service.demo.dto.request.UpdatePlaylistRequest;
import com.playlist_service.demo.dto.response.*;
import com.playlist_service.demo.model.Playlist;
import com.playlist_service.demo.model.PlaylistTrack;
import com.playlist_service.demo.repository.PlaylistRepository;
import com.playlist_service.demo.repository.PlaylistTrackRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class PlaylistService {

    private final PlaylistRepository playlistRepository;
    private final PlaylistTrackRepository playlistTrackRepository;
    private final MusicCatalogClient musicCatalogClient;

    public PlaylistService(PlaylistRepository playlistRepository, PlaylistTrackRepository playlistTrackRepository, MusicCatalogClient musicCatalogClient) {
        this.playlistRepository = playlistRepository;
        this.playlistTrackRepository = playlistTrackRepository;
        this.musicCatalogClient = musicCatalogClient;
    }

    @Transactional
    public PlaylistResponse createPlaylist(
            Long userId,
            CreatePlaylistRequest request
    ) {
        Playlist playlist = new Playlist();

        playlist.setUserId(userId);
        playlist.setName(request.name().trim());
        playlist.setDescription(request.description());
        playlist.setPublic(request.isPublic());

        Playlist saved = playlistRepository.save(playlist);

        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<PlaylistResponse> getMyPlaylists(Long userId) {
        return playlistRepository
                .findByUserIdOrderByUpdatedAtDesc(userId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public PlaylistResponse updatePlaylist(
            Long userId,
            Long playlistId,
            UpdatePlaylistRequest request
    ) {
        Playlist playlist = getOwnedPlaylist(userId, playlistId);

        playlist.setName(request.name().trim());
        playlist.setDescription(request.description());
        playlist.setPublic(request.isPublic());

        return mapToResponse(playlistRepository.save(playlist));
    }

    @Transactional
    public void deletePlaylist(Long userId, Long playlistId) {
        Playlist playlist = getOwnedPlaylist(userId, playlistId);
        playlistRepository.delete(playlist);
    }

    private Playlist getOwnedPlaylist(Long userId, Long playlistId) {
        return playlistRepository
                .findByIdAndUserId(playlistId, userId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Playlist not found with ID: " + playlistId
                ));
    }

    private PlaylistResponse mapToResponse(Playlist playlist) {
        return new PlaylistResponse(
                playlist.getId(),
                playlist.getUserId(),
                playlist.getName(),
                playlist.getDescription(),
                playlist.isPublic(),
                playlist.getTracks().size(),
                playlist.getCreatedAt(),
                playlist.getUpdatedAt()
        );
    }


    @Transactional
    public PlaylistResponse addSongToPlaylist(
            Long userId,
            Long playlistId,
            Long songId
    ) {
        Playlist playlist = getOwnedPlaylist(userId, playlistId);

        // Verify that the song exists in Music Catalog
        musicCatalogClient.getSong(songId);

        // Prevent duplicate songs
        if (playlistTrackRepository.existsByPlaylistIdAndSongId(
                playlistId, songId
        )) {
            throw new IllegalArgumentException(
                    "This song already exists in the playlist"
            );
        }

        PlaylistTrack track = new PlaylistTrack();
        track.setPlaylist(playlist);
        track.setSongId(songId);
        track.setAlbumId(null);

        int nextOrder = playlistTrackRepository
                .findByPlaylistIdOrderByTrackOrderAsc(playlistId)
                .size() + 1;

        track.setTrackOrder(nextOrder);

        playlistTrackRepository.save(track);

        // Update playlist timestamp
        playlistRepository.save(playlist);

        return mapToResponse(playlist);
    }


    @Transactional
    public PlaylistResponse addAlbumToPlaylist(
            Long userId,
            Long playlistId,
            Long albumId
    ) {
        Playlist playlist = getOwnedPlaylist(userId, playlistId);

        // Validate album exists
        musicCatalogClient.getAlbum(albumId);

        // Fetch album tracks
        List<AlbumTrackResponse> albumTracks =
                musicCatalogClient.getAlbumTracks(albumId);

        if (albumTracks.isEmpty()) {
            throw new IllegalArgumentException(
                    "This album does not contain any tracks"
            );
        }

        // Preserve original album track order
        List<AlbumTrackResponse> sortedTracks = albumTracks.stream()
                .sorted(java.util.Comparator.comparing(
                        AlbumTrackResponse::trackNumber,
                        java.util.Comparator.nullsLast(
                                java.util.Comparator.naturalOrder()
                        )
                ))
                .toList();

        int nextOrder = playlistTrackRepository
                .findByPlaylistIdOrderByTrackOrderAsc(playlistId)
                .size() + 1;

        for (AlbumTrackResponse albumTrack : sortedTracks) {

            Long songId = albumTrack.songId();

            // Skip songs already present in the playlist
            if (playlistTrackRepository.existsByPlaylistIdAndSongId(
                    playlistId, songId
            )) {
                continue;
            }

            PlaylistTrack track = new PlaylistTrack();
            track.setPlaylist(playlist);
            track.setSongId(songId);
            track.setAlbumId(albumId);
            track.setTrackOrder(nextOrder++);

            playlistTrackRepository.save(track);
        }

        return mapToResponse(playlist);
    }


    @Transactional(readOnly = true)
    public PlaylistDetailResponse getPlaylistDetails(
            Long userId,
            Long playlistId
    ) {
        Playlist playlist = getOwnedPlaylist(userId, playlistId);

        List<PlaylistTrack> playlistTracks =
                playlistTrackRepository
                        .findByPlaylistIdOrderByTrackOrderAsc(playlistId);

        Map<Long, CatalogAlbumResponse> albumCache = new HashMap<>();

        List<PlaylistTrackResponse> tracks = playlistTracks.stream()
                .map(track -> {
                    CatalogSongResponse song =
                            musicCatalogClient.getSong(track.getSongId());

                    String albumTitle = null;

                    if (track.getAlbumId() != null) {
                        CatalogAlbumResponse album = albumCache.computeIfAbsent(
                                track.getAlbumId(),
                                musicCatalogClient::getAlbum
                        );

                        albumTitle = album.title();
                    }

                    List<String> artists = song.credits() == null
                            ? List.of()
                            : song.credits().stream()
                            .filter(credit ->
                                    "SINGER".equals(credit.role()))
                            .map(credit -> credit.personName())
                            .toList();

                    return new PlaylistTrackResponse(
                            track.getId(),
                            song.id(),
                            song.title(),
                            albumTitle,
                            song.coverImageUrl(),
                            artists,
                            song.durationSeconds(),
                            track.getTrackOrder(),
                            track.getAddedAt()
                    );
                })
                .toList();

        long totalDuration = tracks.stream()
                .map(PlaylistTrackResponse::durationSeconds)
                .filter(java.util.Objects::nonNull)
                .mapToLong(Integer::longValue)
                .sum();

        return new PlaylistDetailResponse(
                playlist.getId(),
                playlist.getUserId(),
                playlist.getName(),
                playlist.getDescription(),
                playlist.isPublic(),
                tracks.size(),
                totalDuration,
                tracks,
                playlist.getCreatedAt(),
                playlist.getUpdatedAt()
        );
    }



    @Transactional
    public PlaylistResponse removeSongFromPlaylist(
            Long userId,
            Long playlistId,
            Long playlistTrackId
    ) {
        Playlist playlist = getOwnedPlaylist(userId, playlistId);

        PlaylistTrack track = playlistTrackRepository
                .findByIdAndPlaylistId(playlistTrackId, playlistId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Track not found in this playlist"
                ));

        playlistTrackRepository.delete(track);

        // Recalculate track positions
        List<PlaylistTrack> remainingTracks =
                playlistTrackRepository
                        .findByPlaylistIdOrderByTrackOrderAsc(playlistId);

        for (int i = 0; i < remainingTracks.size(); i++) {
            remainingTracks.get(i).setTrackOrder(i + 1);
        }

        playlistTrackRepository.saveAll(remainingTracks);

        return mapToResponse(playlist);
    }


    @Transactional
    public PlaylistResponse reorderPlaylistTracks(
            Long userId,
            Long playlistId,
            ReorderPlaylistTracksRequest request
    ) {
        Playlist playlist = getOwnedPlaylist(userId, playlistId);

        List<PlaylistTrack> tracks =
                playlistTrackRepository
                        .findByPlaylistIdOrderByTrackOrderAsc(playlistId);

        List<Long> requestedIds = request.playlistTrackIds();

        // Ensure every track belongs to this playlist
        Set<Long> existingIds = tracks.stream()
                .map(PlaylistTrack::getId)
                .collect(java.util.stream.Collectors.toSet());

        // Prevent duplicate IDs and missing tracks
        if (requestedIds.size() != existingIds.size()
                || new HashSet<>(requestedIds).size() != requestedIds.size()
                || !existingIds.equals(new HashSet<>(requestedIds))) {

            throw new IllegalArgumentException(
                    "Invalid track order. Include every playlist track exactly once."
            );
        }

        // Apply the new order
        for (int i = 0; i < requestedIds.size(); i++) {
            Long trackId = requestedIds.get(i);

            PlaylistTrack track = tracks.stream()
                    .filter(t -> t.getId().equals(trackId))
                    .findFirst()
                    .orElseThrow();

            track.setTrackOrder(i + 1);
        }

        playlistTrackRepository.saveAll(tracks);

        return mapToResponse(playlist);
    }

}
