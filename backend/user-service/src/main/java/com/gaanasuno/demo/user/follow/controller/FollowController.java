package com.gaanasuno.demo.user.follow.controller;

import com.gaanasuno.demo.user.follow.dto.UserListResponse;
import com.gaanasuno.demo.user.follow.service.FollowService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class FollowController {

    private final FollowService followService;

    public FollowController(FollowService followService) {
        this.followService = followService;
    }

    @PostMapping("/{userId}/follow")
    public ResponseEntity<Void> followUser(
            @AuthenticationPrincipal String currentUserId,
            @PathVariable Long userId
    ) {

        followService.follow(
                Long.parseLong(currentUserId),
                userId
        );

        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{userId}/follow")
    public ResponseEntity<Void> unfollowUser(
            @AuthenticationPrincipal String currentUserId,
            @PathVariable Long userId
    ) {

        followService.unfollow(
                Long.parseLong(currentUserId),
                userId
        );

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{userId}/followers")
    public ResponseEntity<UserListResponse> getFollowers(
            @AuthenticationPrincipal String currentUserId,
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        UserListResponse response = followService.getFollowers(
                userId,
                Long.parseLong(currentUserId),
                page,
                size
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{userId}/following")
    public ResponseEntity<UserListResponse> getFollowing(
            @AuthenticationPrincipal String currentUserId,
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        UserListResponse response = followService.getFollowing(
                userId,
                Long.parseLong(currentUserId),
                page,
                size
        );

        return ResponseEntity.ok(response);
    }
}
