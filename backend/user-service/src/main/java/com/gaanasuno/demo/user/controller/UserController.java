package com.gaanasuno.demo.user.controller;
import com.gaanasuno.demo.user.service.UserService;
import com.gaanasuno.demo.user.dto.UpdateUserRequest;
import com.gaanasuno.demo.user.dto.UserResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> getCurrentUser(
            @AuthenticationPrincipal String userId
    ) {
        UserResponse response = userService.getCurrentUser(
                Long.parseLong(userId)
        );

        return ResponseEntity.ok(response);
    }

    @PutMapping("/me")
    public ResponseEntity<UserResponse> updateCurrentUser(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody UpdateUserRequest request
    ) {
        UserResponse response = userService.updateCurrentUser(
                Long.parseLong(userId),
                request
        );

        return ResponseEntity.ok(response);
    }
}