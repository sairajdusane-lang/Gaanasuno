package com.music_media_service.demo.controller;

import com.music_media_service.demo.dto.request.AudioUploadRequest;
import com.music_media_service.demo.dto.request.LinkStagedAudioRequest;
import com.music_media_service.demo.dto.request.StagedAudioUploadRequest;
import com.music_media_service.demo.dto.response.AudioAssetResponse;
import com.music_media_service.demo.dto.response.PlaybackUrlResponse;
import com.music_media_service.demo.service.AudioAssetService;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/audio")
public class AudioAssetController {

    private final AudioAssetService audioAssetService;

    @Value("${media.internal-service-key}")
    private String internalServiceKey;

    public AudioAssetController(AudioAssetService audioAssetService) {
        this.audioAssetService = audioAssetService;
    }

    @PostMapping(
            value = "/upload",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    @ResponseStatus(HttpStatus.CREATED)
    public AudioAssetResponse uploadAudio(
            @Valid @ModelAttribute AudioUploadRequest request
    ) {
        return audioAssetService.uploadAudio(request);
    }

    @GetMapping("/play/{songId}")
    public PlaybackUrlResponse getPlaybackUrl(
            @PathVariable Long songId
    ) {
        return audioAssetService.getPlaybackUrl(songId);
    }

    @PostMapping(
            value = "/staged-upload",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    @ResponseStatus(HttpStatus.CREATED)
    public AudioAssetResponse uploadStagedAudio(
            @RequestHeader("X-INTERNAL-SERVICE-KEY") String serviceKey,
            @Valid @ModelAttribute StagedAudioUploadRequest request
    ) {
        validateInternalServiceKey(serviceKey);
        return audioAssetService.uploadStagedAudio(request);
    }

    @PutMapping("/internal/staged/link")
    public AudioAssetResponse linkStagedAudio(
            @RequestHeader("X-INTERNAL-SERVICE-KEY") String serviceKey,
            @Valid @RequestBody LinkStagedAudioRequest request
    ) {
        validateInternalServiceKey(serviceKey);
        return audioAssetService.linkStagedAudio(request);
    }

    private void validateInternalServiceKey(String serviceKey) {
        if (internalServiceKey == null
                || internalServiceKey.isBlank()
                || !internalServiceKey.equals(serviceKey)) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid internal service credentials."
            );
        }
    }


    @PutMapping(
            value = "/replace/{songId}",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public AudioAssetResponse replaceAudio(
            @PathVariable Long songId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "durationSeconds", required = false)
            Long durationSeconds
    ) {
        return audioAssetService.replaceAudio(
                songId,
                file,
                durationSeconds
        );
    }

}