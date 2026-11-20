package com.gaanasuno.demo.user.profile.controller;
import com.gaanasuno.demo.user.profile.dto.MyProfileResponse;
import com.gaanasuno.demo.user.profile.dto.UserProfileResponse;
import com.gaanasuno.demo.user.profile.service.ProfileService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping("/{userId}/profile")
    public ResponseEntity<UserProfileResponse> getPublicProfile(
            @PathVariable Long userId,
            @AuthenticationPrincipal String currentUserId
    ) {
        UserProfileResponse response = profileService.getPublicProfile(
                userId,
                Long.parseLong(currentUserId)
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/me/profile")
    public ResponseEntity<MyProfileResponse> getMyProfile(
            @AuthenticationPrincipal String currentUserId
    ) {
        MyProfileResponse response = profileService.getMyProfile(
                Long.parseLong(currentUserId)
        );

        return ResponseEntity.ok(response);
    }
}