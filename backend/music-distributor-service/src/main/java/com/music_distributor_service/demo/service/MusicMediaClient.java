package com.music_distributor_service.demo.service;

import com.music_distributor_service.demo.dto.request.LinkStagedAudioRequest;
import com.music_distributor_service.demo.dto.response.ArtworkUploadResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;

@Service
public class MusicMediaClient {

    private final RestClient musicMediaRestClient;
    private final String internalServiceKey;

    public MusicMediaClient(
            @Value("${music-media.base-url}") String baseUrl,
            @Value("${music-media.internal-service-key}") String internalServiceKey
    ) {
        this.musicMediaRestClient = RestClient.builder()
                .baseUrl(baseUrl)
                .build();

        this.internalServiceKey = internalServiceKey;
    }

    public void linkStagedAudio(LinkStagedAudioRequest request) {
        musicMediaRestClient.put()
                .uri("/api/audio/internal/staged/link")
                .header("X-INTERNAL-SERVICE-KEY", internalServiceKey)
                .body(request)
                .retrieve()
                .toBodilessEntity();
    }

    public void uploadStagedAudio(
            Long submissionId,
            Long submissionTrackId,
            MultipartFile file,
            Long durationSeconds
    ) throws IOException {

        InputStreamResource fileResource =
                new InputStreamResource(file.getInputStream()) {
                    @Override
                    public String getFilename() {
                        return file.getOriginalFilename();
                    }

                    @Override
                    public long contentLength() {
                        return -1;
                    }
                };

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("submissionId", submissionId);
        body.add("submissionTrackId", submissionTrackId);
        body.add("file", fileResource);

        if (durationSeconds != null) {
            body.add("durationSeconds", durationSeconds);
        }

        musicMediaRestClient.post()
                .uri("/api/audio/staged-upload")
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .header("X-INTERNAL-SERVICE-KEY", internalServiceKey)
                .body(body)
                .retrieve()
                .toBodilessEntity();
    }

    public void replaceSongAudio(
            Long songId,
            MultipartFile file,
            Long durationSeconds
    ) throws IOException {

        InputStreamResource fileResource =
                new InputStreamResource(file.getInputStream()) {
                    @Override
                    public String getFilename() {
                        return file.getOriginalFilename();
                    }

                    @Override
                    public long contentLength() {
                        return -1;
                    }
                };

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("file", fileResource);

        if (durationSeconds != null) {
            body.add("durationSeconds", durationSeconds);
        }

        musicMediaRestClient.put()
                .uri("/api/audio/replace/{songId}", songId)
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(body)
                .retrieve()
                .toBodilessEntity();
    }

    public String uploadArtwork(MultipartFile file) throws IOException {

        InputStreamResource fileResource =
                new InputStreamResource(file.getInputStream()) {
                    @Override
                    public String getFilename() {
                        return file.getOriginalFilename();
                    }

                    @Override
                    public long contentLength() {
                        return -1;
                    }
                };

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("file", fileResource);

        ArtworkUploadResponse response = musicMediaRestClient.post()
                .uri("/api/artwork/upload")
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(body)
                .retrieve()
                .body(ArtworkUploadResponse.class);

        if (response == null || response.artworkUrl() == null) {
            throw new IllegalStateException("Artwork upload failed");
        }

        return response.artworkUrl();
    }
}