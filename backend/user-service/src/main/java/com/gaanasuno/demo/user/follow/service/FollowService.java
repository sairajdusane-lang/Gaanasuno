package com.gaanasuno.demo.user.follow.service;
import com.gaanasuno.demo.user.follow.model.UserFollow;
import com.gaanasuno.demo.user.follow.repository.UserFollowRepository;
import com.gaanasuno.demo.user.model.User;
import com.gaanasuno.demo.user.repository.UserRepository;
import org.springframework.stereotype.Service;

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

}

