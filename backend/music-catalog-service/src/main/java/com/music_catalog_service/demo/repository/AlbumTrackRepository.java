package com.music_catalog_service.demo.repository;
import com.music_catalog_service.demo.model.AlbumTrack;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface AlbumTrackRepository extends JpaRepository<AlbumTrack, Long> {

    List<AlbumTrack> findByAlbumIdOrderByTrackNumberAsc(Long albumId);

    boolean existsByAlbumIdAndTrackNumber(Long albumId, Integer trackNumber);

    boolean existsByAlbumIdAndTrackNumberAndIdNot(
            Long albumId,
            Integer trackNumber,
            Long id
    );
    List<AlbumTrack> findBySong_IdIn(Collection<Long> songIds);
}

