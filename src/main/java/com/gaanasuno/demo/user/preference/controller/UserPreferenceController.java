package com.gaanasuno.demo.user.preference.controller;
import com.gaanasuno.demo.user.preference.service.UserPreferenceService;
import com.gaanasuno.demo.user.preference.dto.UpdateUserPreferenceRequest;
import com.gaanasuno.demo.user.preference.dto.UserPreferenceResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users/me/preferences")
public class UserPreferenceController {

    private final UserPreferenceService userPreferenceService;

    public UserPreferenceController(UserPreferenceService userPreferenceService) {
        this.userPreferenceService = userPreferenceService;
    }

    @GetMapping
    public ResponseEntity<UserPreferenceResponse> getCurrentUserPreferences(
            @AuthenticationPrincipal String userId
    ) {
        UserPreferenceResponse response =
                userPreferenceService.getPreferences(
                        Long.parseLong(userId)
                );

        return ResponseEntity.ok(response);
    }

    @PutMapping
    public ResponseEntity<Void> updateCurrentUserPreferences(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody UpdateUserPreferenceRequest request
    ) {
        userPreferenceService.updatePreferences(
                Long.parseLong(userId),
                request
        );

        return ResponseEntity.ok().build();
    }
}

