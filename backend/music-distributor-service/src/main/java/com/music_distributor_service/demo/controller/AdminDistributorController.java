package com.music_distributor_service.demo.controller;
import com.music_distributor_service.demo.dto.request.DistributorReviewRequest;
import com.music_distributor_service.demo.dto.response.DistributorProfileResponse;
import com.music_distributor_service.demo.dto.response.DistributorReviewResponse;
import com.music_distributor_service.demo.service.DistributorService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/distributors")
public class AdminDistributorController {

    private final DistributorService distributorService;

    public AdminDistributorController(DistributorService distributorService) {
        this.distributorService = distributorService;
    }

    @GetMapping
    public ResponseEntity<List<DistributorProfileResponse>> getAllDistributors() {
        return ResponseEntity.ok(distributorService.getAllDistributors());
    }


    @PutMapping("/{id}/review")
    public ResponseEntity<DistributorReviewResponse> reviewDistributor(
            @PathVariable Long id,
            @AuthenticationPrincipal String adminUserId,
            @Valid @RequestBody DistributorReviewRequest request) {

        DistributorReviewResponse response =
                distributorService.reviewDistributor(
                        id,
                        Long.parseLong(adminUserId),
                        request
                );

        return ResponseEntity.ok(response);
    }

}

