package com.music_media_service.demo.service;
import com.music_media_service.demo.dto.response.ArtworkUploadResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.UUID;

@Service
public class ArtworkService {

    private static final long MAX_FILE_SIZE = 5L * 1024 * 1024;

    private final SupabaseStorageService supabaseStorageService;

    public ArtworkService(SupabaseStorageService supabaseStorageService) {
        this.supabaseStorageService = supabaseStorageService;
    }

    public ArtworkUploadResponse uploadArtwork(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Please select an image."
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Image must not exceed 5 MB."
            );
        }

        String contentType = file.getContentType();

        if (contentType == null ||
                !java.util.Set.of("image/jpeg", "image/png", "image/webp")
                        .contains(contentType)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only JPEG, PNG and WebP images are supported."
            );
        }

        String extension = switch (contentType) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> throw new IllegalStateException("Unsupported image type.");
        };

        String filePath = "songs/" + UUID.randomUUID() + extension;

        try {
            String artworkUrl = supabaseStorageService.uploadArtwork(
                    filePath,
                    file.getBytes(),
                    contentType
            );

            return new ArtworkUploadResponse(
                    file.getOriginalFilename(),
                    artworkUrl,
                    contentType,
                    file.getSize()
            );

        } catch (IOException exception) {
            throw new RuntimeException("Unable to read artwork file.", exception);
        }
    }
}