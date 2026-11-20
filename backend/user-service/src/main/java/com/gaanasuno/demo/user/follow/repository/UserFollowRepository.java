package com.gaanasuno.demo.user.follow.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import com.gaanasuno.demo.user.follow.model.UserFollow;

import java.util.Optional;


public interface UserFollowRepository extends JpaRepository<UserFollow, Long> {
    boolean existsByFollower_IdAndFollowing_Id(Long followerId, Long followingId);

    Optional<UserFollow> findByFollower_IdAndFollowing_Id(
            Long followerId,
            Long followingId
    );

    Page<UserFollow> findByFollowing_Id(Long followingId, Pageable pageable);

    Page<UserFollow> findByFollower_Id(Long followerId, Pageable pageable);

    long countByFollowing_Id(Long userId);

    long countByFollower_Id(Long userId);

}
