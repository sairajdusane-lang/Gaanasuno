package com.gaanasuno.demo.user.preference.repository;

import com.gaanasuno.demo.user.preference.model.UserPreference;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserPreferenceRepository extends JpaRepository<UserPreference,Long> {
    Optional<UserPreference> findByUserId(Long userId);
}
