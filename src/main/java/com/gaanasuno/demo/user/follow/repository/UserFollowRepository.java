package com.gaanasuno.demo.user.follow.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.gaanasuno.demo.user.follow.model.UserFollow;

import java.util.Optional;


public interface UserFollowRepository extends JpaRepository<UserFollow, Long> {
    boolean existsByFollower_IdAndFollowing_Id(Long followerId, Long followingId);
    Optional<UserFollow> findByFollower_IdAndFollowing_Id(
            Long followerId,
            Long followingId
    );
}
