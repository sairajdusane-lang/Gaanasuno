package com.music_distributor_service.demo.controller;
import com.music_distributor_service.demo.dto.request.AlbumSubmissionReviewRequest;
import com.music_distributor_service.demo.dto.request.ResolveArtistCreditRequest;
import com.music_distributor_service.demo.dto.response.*;
import com.music_distributor_service.demo.service.AlbumSubmissionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/album-submissions")
public class AdminAlbumSubmissionController {

    private final AlbumSubmissionService albumSubmissionService;

    public AdminAlbumSubmissionController(
            AlbumSubmissionService albumSubmissionService
    ) {
        this.albumSubmissionService = albumSubmissionService;
    }

    @PutMapping("/{id}/review")
    public ResponseEntity<AlbumSubmissionReviewResponse> reviewSubmission(
            @PathVariable Long id,
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody AlbumSubmissionReviewRequest request
    ) {

        return ResponseEntity.ok(
                albumSubmissionService.reviewSubmission(
                        id,
                        Long.parseLong(userId),
                        request
                )
        );
    }

    @GetMapping
    public ResponseEntity<List<AlbumSubmissionResponse>> getAllSubmissions() {
        return ResponseEntity.ok(
                albumSubmissionService.getAllSubmissions()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<AlbumSubmissionDetailResponse> getSubmissionDetails(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(
                albumSubmissionService.getSubmissionDetails(id)
        );
    }

    @PutMapping("/{submissionId}/tracks/{trackId}/artist-credits/{creditId}/resolve")
    public ResponseEntity<TrackArtistCreditDetailResponse> resolveArtistCredit(
            @PathVariable Long submissionId,
            @PathVariable Long trackId,
            @PathVariable Long creditId,
            @Valid @RequestBody ResolveArtistCreditRequest request
    ) {

        return ResponseEntity.ok(
                albumSubmissionService.resolveArtistCredit(
                        submissionId,
                        trackId,
                        creditId,
                        request
                )
        );
    }

    @PostMapping("/{id}/publish")
    public ResponseEntity<AlbumPublishingResponse> publishSubmission(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(
                albumSubmissionService.publishApprovedSubmission(id)
        );
    }
}
