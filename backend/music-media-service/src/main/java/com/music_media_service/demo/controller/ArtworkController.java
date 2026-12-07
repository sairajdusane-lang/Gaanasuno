package com.music_media_service.demo.controller;
import com.music_media_service.demo.dto.response.ArtworkUploadResponse;
import com.music_media_service.demo.service.ArtworkService;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/artwork")
@CrossOrigin(origins = "http://localhost:5173")
public class ArtworkController {

    private final ArtworkService artworkService;

    public ArtworkController(ArtworkService artworkService) {
        this.artworkService = artworkService;
    }

    @PostMapping(
            value = "/upload",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    @ResponseStatus(HttpStatus.CREATED)
    public ArtworkUploadResponse uploadArtwork(
            @RequestParam("file") MultipartFile file
    ) {
        return artworkService.uploadArtwork(file);
    }
}
