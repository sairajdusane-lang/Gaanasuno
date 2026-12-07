
package com.music_distributor_service.demo.repository;

import com.music_distributor_service.demo.enums.DistributorStatus;
import com.music_distributor_service.demo.model.Distributor;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DistributorRepository extends JpaRepository<Distributor, Long> {

    Optional<Distributor> findByContactEmailIgnoreCase(String contactEmail);

    Optional<Distributor> findByContactPhone(String contactPhone);

    Optional<Distributor> findByUserId(Long userId);

    boolean existsByContactEmailIgnoreCase(String contactEmail);

    boolean existsByContactPhone(String contactPhone);

    List<Distributor> findAllByStatus(DistributorStatus status);


}
