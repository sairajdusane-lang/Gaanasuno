package com.gaanasuno.demo.user.follow.service;
import com.gaanasuno.demo.user.follow.dto.UserListResponse;
import com.gaanasuno.demo.user.follow.dto.UserSummaryResponse;
import com.gaanasuno.demo.user.follow.model.UserFollow;
import com.gaanasuno.demo.user.follow.repository.UserFollowRepository;
import com.gaanasuno.demo.user.model.User;
import com.gaanasuno.demo.user.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class FollowService {

    private final UserRepository userRepository;
    private final UserFollowRepository userFollowRepository;

    public FollowService(
            UserRepository userRepository,
            UserFollowRepository userFollowRepository
    ) {
        this.userRepository = userRepository;
        this.userFollowRepository = userFollowRepository;
    }

    public void follow(Long followerId, Long followingId) {

        if (followerId.equals(followingId)) {
            throw new IllegalArgumentException("You cannot follow yourself");
        }

        User follower = userRepository.findById(followerId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Follower not found")
                );

        User following = userRepository.findById(followingId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User to follow not found")
                );

        boolean alreadyFollowing =
                userFollowRepository.existsByFollower_IdAndFollowing_Id(
                        followerId,
                        followingId
                );

        if (alreadyFollowing) {
            return;
        }

        UserFollow userFollow = new UserFollow(follower, following);

        userFollowRepository.save(userFollow);
    }


    public void unfollow(Long followerId, Long followingId) {

        userFollowRepository
                .findByFollower_IdAndFollowing_Id(followerId, followingId)
                .ifPresent(userFollowRepository::delete);
    }

    public UserListResponse getFollowers(
            Long userId,
            Long currentUserId,
            int page,
            int size
    ) {
        userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Pageable pageable = PageRequest.of(page, size);

        Page<UserFollow> followersPage =
                userFollowRepository.findByFollowing_Id(userId, pageable);

        List<UserSummaryResponse> users = followersPage.getContent()
                .stream()
                .map(follow -> {
                    User follower = follow.getFollower();

                    boolean followedByMe =
                            userFollowRepository.existsByFollower_IdAndFollowing_Id(
                                    currentUserId,
                                    follower.getId()
                            );

                    return new UserSummaryResponse(
                            follower.getId(),
                            follower.getName(),
                            followedByMe
                    );
                })
                .toList();

        return new UserListResponse(
                users,
                followersPage.getNumber(),
                followersPage.getSize(),
                followersPage.getTotalElements(),
                followersPage.getTotalPages(),
                followersPage.hasNext()
        );
    }

    public UserListResponse getFollowing(
            Long userId,
            Long currentUserId,
            int page,
            int size
    ) {
        userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Pageable pageable = PageRequest.of(page, size);

        Page<UserFollow> followingPage =
                userFollowRepository.findByFollower_Id(userId, pageable);

        List<UserSummaryResponse> users = followingPage.getContent()
                .stream()
                .map(follow -> {
                    User following = follow.getFollowing();

                    boolean followedByMe =
                            userFollowRepository.existsByFollower_IdAndFollowing_Id(
                                    currentUserId,
                                    following.getId()
                            );

                    return new UserSummaryResponse(
                            following.getId(),
                            following.getName(),
                            followedByMe
                    );
                })
                .toList();

        return new UserListResponse(
                users,
                followingPage.getNumber(),
                followingPage.getSize(),
                followingPage.getTotalElements(),
                followingPage.getTotalPages(),
                followingPage.hasNext()
        );
    }

}

