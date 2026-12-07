
package com.music_distributor_service.demo.service;

import com.music_distributor_service.demo.model.AlbumSubmission;
import com.music_distributor_service.demo.model.AlbumSubmissionTrack;
import com.music_distributor_service.demo.repository.AlbumSubmissionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class AlbumPublishingCheckpointService {

    private final AlbumSubmissionRepository albumSubmissionRepository;

    public AlbumPublishingCheckpointService(
            AlbumSubmissionRepository albumSubmissionRepository
    ) {
        this.albumSubmissionRepository = albumSubmissionRepository;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void saveAlbumId(Long submissionId, Long catalogAlbumId) {
        AlbumSubmission submission = getSubmission(submissionId);
        submission.setCatalogAlbumId(catalogAlbumId);
        albumSubmissionRepository.save(submission);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void saveTrackSongId(
            Long submissionId,
            Long trackId,
            Long catalogSongId
    ) {
        AlbumSubmission submission = getSubmission(submissionId);

        AlbumSubmissionTrack track = getTrack(submission, trackId);
        track.setCatalogSongId(catalogSongId);

        albumSubmissionRepository.save(submission);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void saveAlbumTrackId(
            Long submissionId,
            Long trackId,
            Long catalogAlbumTrackId
    ) {
        AlbumSubmission submission = getSubmission(submissionId);

        AlbumSubmissionTrack track = getTrack(submission, trackId);
        track.setCatalogAlbumTrackId(catalogAlbumTrackId);

        albumSubmissionRepository.save(submission);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void markPublished(Long submissionId) {
        AlbumSubmission submission = getSubmission(submissionId);
        submission.setPublishedAt(LocalDateTime.now());
        albumSubmissionRepository.save(submission);
    }

    private AlbumSubmission getSubmission(Long submissionId) {
        return albumSubmissionRepository
                .findWithTracksById(submissionId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Album submission not found: " + submissionId
                ));
    }

    private AlbumSubmissionTrack getTrack(
            AlbumSubmission submission,
            Long trackId
    ) {
        return submission.getTracks().stream()
                .filter(track -> track.getId().equals(trackId))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException(
                        "Track not found: " + trackId
                ));
    }
}
