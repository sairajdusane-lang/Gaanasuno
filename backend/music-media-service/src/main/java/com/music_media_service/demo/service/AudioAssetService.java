package com.music_media_service.demo.service;
import com.music_media_service.demo.dto.request.AudioUploadRequest;
import com.music_media_service.demo.dto.request.LinkStagedAudioRequest;
import com.music_media_service.demo.dto.request.StagedAudioUploadRequest;
import com.music_media_service.demo.dto.response.AudioAssetResponse;
import com.music_media_service.demo.dto.response.PlaybackUrlResponse;
import com.music_media_service.demo.enums.AudioAssetStatus;
import com.music_media_service.demo.enums.StorageProvider;
import com.music_media_service.demo.model.AudioAsset;
import com.music_media_service.demo.repository.AudioAssetRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class AudioAssetService {

    private static final long MAX_FILE_SIZE = 50L * 1024 * 1024;

    private final AudioAssetRepository audioAssetRepository;
    private final SupabaseStorageService supabaseStorageService;


    public AudioAssetService(
            AudioAssetRepository audioAssetRepository,
            SupabaseStorageService supabaseStorageService
    ) {
        this.audioAssetRepository = audioAssetRepository;
        this.supabaseStorageService = supabaseStorageService;
    }

    public AudioAssetResponse uploadAudio(AudioUploadRequest request) {

        MultipartFile file = request.file();

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select an MP3 file.");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                    "File size must not exceed 50 MB."
            );
        }

        String originalFileName = file.getOriginalFilename();

        if (originalFileName == null ||
                !originalFileName.toLowerCase().endsWith(".mp3")) {
            throw new IllegalArgumentException(
                    "Only MP3 files are supported."
            );
        }

        if (audioAssetRepository.findBySongId(request.songId()).isPresent()) {
            throw new IllegalArgumentException(
                    "Audio already exists for this song."
            );
        }

        try {
            String filePath = "original/song-" + request.songId()
                    + "/" + UUID.randomUUID() + ".mp3";

            String contentType = "audio/mpeg";

            supabaseStorageService.uploadAudio(
                    filePath,
                    file.getBytes(),
                    contentType
            );

            AudioAsset audioAsset = new AudioAsset();

            audioAsset.setSongId(request.songId());
            audioAsset.setOriginalFileName(originalFileName);
            audioAsset.setStorageProvider(StorageProvider.SUPABASE);
            audioAsset.setStoragePath(filePath);
            audioAsset.setContentType(contentType);
            audioAsset.setFileSizeBytes(file.getSize());
            audioAsset.setDurationSeconds(request.durationSeconds());
            audioAsset.setStatus(AudioAssetStatus.AVAILABLE);

            AudioAsset savedAsset = audioAssetRepository.save(audioAsset);

            return new AudioAssetResponse(
                    savedAsset.getId(),
                    savedAsset.getSongId(),
                    savedAsset.getOriginalFileName(),
                    savedAsset.getStorageProvider().name(),
                    savedAsset.getStoragePath(),
                    savedAsset.getContentType(),
                    savedAsset.getFileSizeBytes(),
                    savedAsset.getDurationSeconds(),
                    savedAsset.getStatus().name(),
                    savedAsset.getCreatedAt()
            );

        } catch (java.io.IOException exception) {
            throw new RuntimeException(
                    "Unable to read the uploaded audio file.",
                    exception
            );
        }
    }


    private static final int PLAYBACK_URL_EXPIRY_SECONDS = 3600;

    public PlaybackUrlResponse getPlaybackUrl(Long songId) {

        AudioAsset audioAsset = audioAssetRepository.findBySongId(songId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Audio not found for this song."
                ));

        if (audioAsset.getStatus() != AudioAssetStatus.AVAILABLE) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Audio is not available for playback."
            );
        }

        String playbackUrl = supabaseStorageService.createSignedUrl(
                audioAsset.getStoragePath(),
                PLAYBACK_URL_EXPIRY_SECONDS
        );

        LocalDateTime expiresAt = LocalDateTime.now()
                .plusSeconds(PLAYBACK_URL_EXPIRY_SECONDS);

        return new PlaybackUrlResponse(
                audioAsset.getId(),
                audioAsset.getSongId(),
                playbackUrl,
                expiresAt
        );
    }

    public AudioAssetResponse uploadStagedAudio(StagedAudioUploadRequest request) {

        MultipartFile file = request.file();

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select an MP3 file.");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("File size must not exceed 50 MB.");
        }

        String originalFileName = file.getOriginalFilename();

        if (originalFileName == null ||
                !originalFileName.toLowerCase().endsWith(".mp3")) {
            throw new IllegalArgumentException("Only MP3 files are supported.");
        }

        if (audioAssetRepository.existsBySubmissionIdAndSubmissionTrackId(
                request.submissionId(),
                request.submissionTrackId()
        )) {
            throw new IllegalArgumentException("Audio already uploaded for this submission track");
        }

        try {
            String filePath = "staged/submission-" + request.submissionId()
                    + "/track-" + request.submissionTrackId()
                    + "/" + UUID.randomUUID() + ".mp3";

            String contentType = "audio/mpeg";

            long uploadStart = System.nanoTime();

            supabaseStorageService.uploadAudio(
                    filePath,
                    file.getBytes(),
                    contentType
            );

            long uploadTimeMs =
                    (System.nanoTime() - uploadStart) / 1_000_000;

            System.out.println("Supabase upload time: " + uploadTimeMs + " ms");
            System.out.println("MP3 file size: " + file.getSize() + " bytes");

            AudioAsset audioAsset = new AudioAsset();

            audioAsset.setSubmissionId(request.submissionId());
            audioAsset.setSubmissionTrackId(request.submissionTrackId());
            audioAsset.setSongId(null);
            audioAsset.setOriginalFileName(originalFileName);
            audioAsset.setStorageProvider(StorageProvider.SUPABASE);
            audioAsset.setStoragePath(filePath);
            audioAsset.setContentType(contentType);
            audioAsset.setFileSizeBytes(file.getSize());
            audioAsset.setDurationSeconds(request.durationSeconds());
            audioAsset.setStatus(AudioAssetStatus.AVAILABLE);

            AudioAsset savedAsset = audioAssetRepository.save(audioAsset);

            return new AudioAssetResponse(
                    savedAsset.getId(),
                    savedAsset.getSongId(),
                    savedAsset.getOriginalFileName(),
                    savedAsset.getStorageProvider().name(),
                    savedAsset.getStoragePath(),
                    savedAsset.getContentType(),
                    savedAsset.getFileSizeBytes(),
                    savedAsset.getDurationSeconds(),
                    savedAsset.getStatus().name(),
                    savedAsset.getCreatedAt()
            );

        } catch (java.io.IOException exception) {
            throw new RuntimeException(
                    "Unable to read the uploaded audio file.",
                    exception
            );
        }
    }

    public AudioAssetResponse linkStagedAudio(LinkStagedAudioRequest request) {

        AudioAsset audioAsset = audioAssetRepository
                .findBySubmissionIdAndSubmissionTrackId(
                        request.submissionId(),
                        request.submissionTrackId()
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Staged audio not found for this submission track."
                ));

        if (audioAsset.getSongId() != null) {
            if (audioAsset.getSongId().equals(request.songId())) {
                // Idempotent: already linked to the same song.
                return toAudioAssetResponse(audioAsset);
            }

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Staged audio is already linked to another song."
            );
        }

        if (audioAssetRepository.findBySongId(request.songId()).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Audio already exists for this song."
            );
        }

        audioAsset.setSongId(request.songId());

        AudioAsset savedAsset = audioAssetRepository.save(audioAsset);

        return toAudioAssetResponse(savedAsset);
    }

    private AudioAssetResponse toAudioAssetResponse(AudioAsset asset) {
        return new AudioAssetResponse(
                asset.getId(),
                asset.getSongId(),
                asset.getOriginalFileName(),
                asset.getStorageProvider().name(),
                asset.getStoragePath(),
                asset.getContentType(),
                asset.getFileSizeBytes(),
                asset.getDurationSeconds(),
                asset.getStatus().name(),
                asset.getCreatedAt()
        );
    }


    public AudioAssetResponse replaceAudio(
            Long songId,
            MultipartFile file,
            Long durationSeconds
    ) {

        if (songId == null || songId <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid song ID."
            );
        }

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select an MP3 file."
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "File size must not exceed 50 MB."
            );
        }

        String originalFileName = file.getOriginalFilename();

        if (originalFileName == null ||
                !originalFileName.toLowerCase().endsWith(".mp3")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only MP3 files are supported."
            );
        }

        if (durationSeconds != null && durationSeconds <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Duration must be greater than zero."
            );
        }

        AudioAsset existingAsset = audioAssetRepository.findBySongId(songId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Existing audio not found for this song."
                ));

        String oldFilePath = existingAsset.getStoragePath();

        String newFilePath = "original/song-" + songId
                + "/" + UUID.randomUUID() + ".mp3";

        String contentType = "audio/mpeg";

        try {
            byte[] fileBytes = file.getBytes();

            // Upload new audio first. Do not touch the old object yet.
            supabaseStorageService.uploadAudio(
                    newFilePath,
                    fileBytes,
                    contentType
            );

            // Update the existing database record.
            existingAsset.setOriginalFileName(originalFileName);
            existingAsset.setStorageProvider(StorageProvider.SUPABASE);
            existingAsset.setStoragePath(newFilePath);
            existingAsset.setContentType(contentType);
            existingAsset.setFileSizeBytes(file.getSize());
            existingAsset.setDurationSeconds(durationSeconds);
            existingAsset.setStatus(AudioAssetStatus.AVAILABLE);

            AudioAsset savedAsset;

            try {
                savedAsset = audioAssetRepository.save(existingAsset);
            } catch (RuntimeException exception) {

                // Database save failed. Keep the old audio and
                // attempt to clean up the newly uploaded object.
                try {
                    supabaseStorageService.deleteAudio(newFilePath);
                } catch (RuntimeException cleanupException) {
                    System.err.println(
                            "Unable to clean up replacement audio: "
                                    + newFilePath
                    );
                }

                throw exception;
            }

            // Database now points to the new audio.
            // Old object cleanup must never invalidate the replacement.
            try {
                supabaseStorageService.deleteAudio(oldFilePath);
            } catch (RuntimeException cleanupException) {
                System.err.println(
                        "Unable to delete old audio object: " + oldFilePath
                );
            }

            return toAudioAssetResponse(savedAsset);

        } catch (java.io.IOException exception) {
            throw new RuntimeException(
                    "Unable to read the replacement audio file.",
                    exception
            );
        }
    }

}