package com.playlist_service.demo.repository;
import com.playlist_service.demo.model.PlaylistTrack;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PlaylistTrackRepository extends JpaRepository<PlaylistTrack, Long> {

    List<PlaylistTrack> findByPlaylistIdOrderByTrackOrderAsc(Long playlistId);

    Optional<PlaylistTrack> findByIdAndPlaylistId(
            Long trackId,
            Long playlistId
    );

    boolean existsByPlaylistIdAndSongId(Long playlistId, Long songId);

    long countByPlaylistId(Long playlistId);

}
