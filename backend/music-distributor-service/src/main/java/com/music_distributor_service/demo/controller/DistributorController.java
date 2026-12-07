package com.music_distributor_service.demo.controller;
import com.music_distributor_service.demo.dto.request.DistributorProfileUpdateRequest;
import com.music_distributor_service.demo.dto.request.DistributorRegistrationRequest;
import com.music_distributor_service.demo.dto.response.DistributorProfileResponse;
import com.music_distributor_service.demo.dto.response.DistributorRegistrationResponse;
import com.music_distributor_service.demo.service.DistributorService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/distributors")
public class DistributorController {

    private final DistributorService distributorService;

    public DistributorController(DistributorService distributorService) {
        this.distributorService = distributorService;
    }

    @PostMapping("/register")
    public ResponseEntity<DistributorRegistrationResponse> registerDistributor(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody DistributorRegistrationRequest request
    ) {

        DistributorRegistrationResponse response =
                distributorService.registerDistributor(
                        Long.parseLong(userId),
                        request
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    @GetMapping("/me")
    public ResponseEntity<DistributorProfileResponse> getMyProfile(
            @AuthenticationPrincipal String userId) {

        DistributorProfileResponse response =
                distributorService.getMyProfile(Long.parseLong(userId));

        return ResponseEntity.ok(response);
    }


    @PutMapping("/me")
    public ResponseEntity<DistributorProfileResponse> updateMyProfile(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody DistributorProfileUpdateRequest request) {

        DistributorProfileResponse response =
                distributorService.updateMyProfile(
                        Long.parseLong(userId),
                        request
                );

        return ResponseEntity.ok(response);
    }

}

