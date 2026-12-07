package com.music_ingestion_service.demo.repository;
import com.music_ingestion_service.demo.model.MusicImport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MusicImportRepository extends JpaRepository<MusicImport, Long> {

    Optional<MusicImport> findByMusicBrainzReleaseId(String musicBrainzReleaseId);

    boolean existsByMusicBrainzReleaseId(String musicBrainzReleaseId);
}
