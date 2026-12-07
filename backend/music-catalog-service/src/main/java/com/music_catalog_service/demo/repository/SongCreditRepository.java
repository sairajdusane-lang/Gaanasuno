
package com.music_catalog_service.demo.repository;

import com.music_catalog_service.demo.model.SongCredit;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SongCreditRepository extends JpaRepository<SongCredit, Long> {

    List<SongCredit> findByPersonId(Long personId);

    List<SongCredit> findBySongId(Long songId);

    Optional<SongCredit> findByIdAndSongId(Long id, Long songId);

    boolean existsBySongIdAndPersonIdAndRole(
            Long songId,
            Long personId,
            com.music_catalog_service.demo.enums.SongCreditRole role
    );
}
