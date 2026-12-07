
package com.music_distributor_service.demo.repository;

import com.music_distributor_service.demo.model.AlbumSubmission;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AlbumSubmissionRepository
        extends JpaRepository<AlbumSubmission, Long> {

    List<AlbumSubmission> findAllByDistributor_UserIdOrderByCreatedAtDesc(
            Long userId
    );

    List<AlbumSubmission> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"tracks"})
    Optional<AlbumSubmission> findWithTracksById(Long id);

    @EntityGraph(attributePaths = {"tracks"})
    Optional<AlbumSubmission> findWithTracksAndCreditsById(Long id);
}
