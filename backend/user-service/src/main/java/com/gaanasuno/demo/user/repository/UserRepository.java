package com.gaanasuno.demo.user.repository;

import com.gaanasuno.demo.user.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByPhoneNumber(String phoneNumber);

    boolean existsByUsername(String username);

    boolean existsByUsernameAndIdNot(String username, Long id);

    List<User> findTop20ByUsernameContainingIgnoreCaseAndIdNot(
            String username,
            Long userId
    );
}