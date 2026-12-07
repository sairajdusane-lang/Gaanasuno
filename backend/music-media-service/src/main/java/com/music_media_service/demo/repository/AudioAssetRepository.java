package com.music_media_service.demo.repository;

import com.music_media_service.demo.enums.AudioAssetStatus;
import com.music_media_service.demo.model.AudioAsset;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AudioAssetRepository extends JpaRepository<AudioAsset, Long> {

    Optional<AudioAsset> findBySongId(Long songId);

    Optional<AudioAsset> findBySubmissionIdAndSubmissionTrackId(
            Long submissionId,
            Long submissionTrackId
    );

    List<AudioAsset> findAllByStatus(AudioAssetStatus status);

    boolean existsByStoragePath(String storagePath);

    boolean existsBySubmissionIdAndSubmissionTrackId(
            Long submissionId,
            Long submissionTrackId
    );
}