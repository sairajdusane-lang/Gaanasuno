package com.music_distributor_service.demo.controller;
import com.music_distributor_service.demo.dto.request.*;
import com.music_distributor_service.demo.dto.response.AddSubmissionArtistCreditResponse;
import com.music_distributor_service.demo.dto.response.AlbumSubmissionDetailResponse;
import com.music_distributor_service.demo.dto.response.AlbumSubmissionResponse;
import com.music_distributor_service.demo.service.AlbumSubmissionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/distributor/album-submissions")
public class AlbumSubmissionController {

    private final AlbumSubmissionService albumSubmissionService;

    public AlbumSubmissionController(
            AlbumSubmissionService albumSubmissionService
    ) {
        this.albumSubmissionService = albumSubmissionService;
    }

    @PostMapping
    public ResponseEntity<AlbumSubmissionResponse> submitAlbum(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody CreateAlbumSubmissionRequest request
    ) {

        AlbumSubmissionResponse response =
                albumSubmissionService.submitAlbum(
                        Long.parseLong(userId),
                        request
                );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<AlbumSubmissionResponse>> getMySubmissions(
            @AuthenticationPrincipal String userId
    ) {
        return ResponseEntity.ok(
                albumSubmissionService.getMySubmissions(
                        Long.parseLong(userId)
                )
        );
    }


    @GetMapping("/{submissionId}")
    public ResponseEntity<AlbumSubmissionDetailResponse> getMySubmissionDetails(
            @AuthenticationPrincipal String userId,
            @PathVariable Long submissionId
    ) {
        return ResponseEntity.ok(
                albumSubmissionService.getMySubmissionDetails(
                        Long.parseLong(userId),
                        submissionId
                )
        );
    }


    @PostMapping(
            value = "/{submissionId}/tracks/{trackId}/audio",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<Void> uploadTrackAudio(
            @AuthenticationPrincipal String userId,
            @PathVariable Long submissionId,
            @PathVariable Long trackId,
            @RequestParam("file") MultipartFile file
    ) throws IOException {

        albumSubmissionService.uploadTrackAudio(
                Long.parseLong(userId),
                submissionId,
                trackId,
                file
        );

        return ResponseEntity.status(HttpStatus.CREATED).build();
    }


    @PutMapping("/{submissionId}")
    public ResponseEntity<AlbumSubmissionDetailResponse> updateAlbumSubmission(
            @AuthenticationPrincipal String userId,
            @PathVariable Long submissionId,
            @Valid @RequestBody UpdateAlbumSubmissionRequest request) {

        AlbumSubmissionDetailResponse response =
                albumSubmissionService.updateAlbumSubmission(
                        Long.parseLong(userId),
                        submissionId,
                        request
                );

        return ResponseEntity.ok(response);
    }


    @PutMapping("/{submissionId}/tracks/{trackId}")
    public ResponseEntity<AlbumSubmissionDetailResponse> updateSubmissionTrack(
            @AuthenticationPrincipal String userId,
            @PathVariable Long submissionId,
            @PathVariable Long trackId,
            @Valid @RequestBody UpdateSubmissionTrackRequest request) {

        AlbumSubmissionDetailResponse response =
                albumSubmissionService.updateSubmissionTrack(
                        Long.parseLong(userId),
                        submissionId,
                        trackId,
                        request
                );

        return ResponseEntity.ok(response);
    }



    @PostMapping("/{submissionId}/tracks")
    public ResponseEntity<AlbumSubmissionDetailResponse> addSubmissionTrack(
            @AuthenticationPrincipal String userId,
            @PathVariable Long submissionId,
            @Valid @RequestBody AddSubmissionTrackRequest request) {

        AlbumSubmissionDetailResponse response =
                albumSubmissionService.addSubmissionTrack(
                        Long.parseLong(userId),
                        submissionId,
                        request
                );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }



    @DeleteMapping("/{submissionId}/tracks/{trackId}")
    public ResponseEntity<AlbumSubmissionDetailResponse> removeSubmissionTrack(
            @AuthenticationPrincipal String userId,
            @PathVariable Long submissionId,
            @PathVariable Long trackId) {

        AlbumSubmissionDetailResponse response =
                albumSubmissionService.removeSubmissionTrack(
                        Long.parseLong(userId),
                        submissionId,
                        trackId
                );

        return ResponseEntity.ok(response);
    }


    @PostMapping("/{submissionId}/tracks/{trackId}/credits")
    public ResponseEntity<AddSubmissionArtistCreditResponse> addArtistCredit(
            @AuthenticationPrincipal String userId,
            @PathVariable Long submissionId,
            @PathVariable Long trackId,
            @Valid @RequestBody AddSubmissionArtistCreditRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED).body(
                albumSubmissionService.addSubmissionArtistCredit(
                        Long.parseLong(userId),
                        submissionId,
                        trackId,
                        request
                )
        );
    }



    @PutMapping("/{submissionId}/tracks/{trackId}/credits/{creditId}")
    public ResponseEntity<AlbumSubmissionDetailResponse> updateArtistCredit(
            @AuthenticationPrincipal String userId,
            @PathVariable Long submissionId,
            @PathVariable Long trackId,
            @PathVariable Long creditId,
            @Valid @RequestBody UpdateSubmissionArtistCreditRequest request) {

        return ResponseEntity.ok(
                albumSubmissionService.updateSubmissionArtistCredit(
                        Long.parseLong(userId),
                        submissionId,
                        trackId,
                        creditId,
                        request
                )
        );
    }


    @PostMapping("/{submissionId}/tracks/{trackId}/credits/{creditId}/create-person")
    public ResponseEntity<AlbumSubmissionDetailResponse> manuallyCreateArtist(
            @AuthenticationPrincipal String userId,
            @PathVariable Long submissionId,
            @PathVariable Long trackId,
            @PathVariable Long creditId) {

        return ResponseEntity.status(HttpStatus.CREATED).body(
                albumSubmissionService.manuallyCreateArtistCredit(
                        Long.parseLong(userId),
                        submissionId,
                        trackId,
                        creditId
                )
        );
    }


    @PostMapping(
            value = "/{submissionId}/artwork",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<String> uploadAlbumArtwork(
            @AuthenticationPrincipal String userId,
            @PathVariable Long submissionId,
            @RequestParam("file") MultipartFile file
    ) throws IOException {

        String artworkUrl = albumSubmissionService.uploadAlbumArtwork(
                Long.parseLong(userId),
                submissionId,
                file
        );

        return ResponseEntity.ok(artworkUrl);
    }

    @DeleteMapping(
            "/{submissionId}/tracks/{trackId}/credits/{creditId}"
    )
    public ResponseEntity<AlbumSubmissionDetailResponse> removeArtistCredit(
            @AuthenticationPrincipal String userId,
            @PathVariable Long submissionId,
            @PathVariable Long trackId,
            @PathVariable Long creditId
    ) {
        return ResponseEntity.ok(
                albumSubmissionService.removeSubmissionArtistCredit(
                        Long.parseLong(userId),
                        submissionId,
                        trackId,
                        creditId
                )
        );
    }

    @DeleteMapping("/{submissionId}")
    public ResponseEntity<Void> deleteAlbumSubmission(
            @AuthenticationPrincipal String userId,
            @PathVariable Long submissionId) {

        albumSubmissionService.deleteAlbumSubmission(
                Long.parseLong(userId),
                submissionId
        );

        return ResponseEntity.noContent().build();
    }
}
