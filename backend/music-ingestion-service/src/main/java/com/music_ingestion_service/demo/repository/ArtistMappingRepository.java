package com.music_ingestion_service.demo.repository;
import com.music_ingestion_service.demo.model.ArtistMapping;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ArtistMappingRepository
        extends JpaRepository<ArtistMapping, Long> {

    Optional<ArtistMapping> findByMusicBrainzArtistId(
            String musicBrainzArtistId
    );
}
