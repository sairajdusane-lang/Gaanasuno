
package com.music_media_service.demo.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriUtils;

import java.nio.charset.StandardCharsets;
import java.util.Map;

@Service
public class SupabaseStorageService {

    private final RestClient restClient;
    private final String bucket;
    private final String supabaseUrl;
    private final String artworkBucket;

    public SupabaseStorageService(
            @Value("${supabase.url}") String supabaseUrl,
            @Value("${supabase.secret-key}") String secretKey,
            @Value("${supabase.bucket}") String audioBucket,
            @Value("${supabase.artwork-bucket}") String artworkBucket
    ) {
        this.bucket = audioBucket;
        this.artworkBucket = artworkBucket;
        this.supabaseUrl = supabaseUrl.replaceAll("/+$", "");

        this.restClient = RestClient.builder()
                .baseUrl(this.supabaseUrl)
                .defaultHeader("apikey", secretKey)
                .build();
    }

    public String uploadAudio(
            String filePath,
            byte[] fileBytes,
            String contentType
    ) {
        String encodedPath =
                UriUtils.encodePath(filePath, StandardCharsets.UTF_8);

        restClient.post()
                .uri("/storage/v1/object/" + bucket + "/" + encodedPath)
                .header("Content-Type", contentType)
                .header("x-upsert", "false")
                .body(fileBytes)
                .retrieve()
                .toBodilessEntity();

        return filePath;
    }

    public String createSignedUrl(
            String filePath,
            int expiresInSeconds
    ) {

        Map<String, Object> requestBody = Map.of(
                "expiresIn", expiresInSeconds
        );

        String encodedPath =
                UriUtils.encodePath(filePath, StandardCharsets.UTF_8);

        Map<?, ?> response = restClient.post()
                .uri("/storage/v1/object/sign/" + bucket + "/" + encodedPath)
                .contentType(MediaType.APPLICATION_JSON)
                .body(requestBody)
                .retrieve()
                .body(Map.class);

        if (response == null || response.get("signedURL") == null) {
            throw new IllegalStateException(
                    "Supabase did not return a signed URL."
            );
        }

        String signedPath = response.get("signedURL").toString();

        if (signedPath.startsWith("http")) {
            return signedPath;
        }

        if (signedPath.startsWith("/storage/v1/")) {
            return supabaseUrl + signedPath;
        }

        return supabaseUrl + "/storage/v1" +
                (signedPath.startsWith("/") ? signedPath : "/" + signedPath);
    }


    public String uploadArtwork(
            String filePath,
            byte[] fileBytes,
            String contentType
    ) {
        String encodedPath =
                UriUtils.encodePath(filePath, StandardCharsets.UTF_8);

        restClient.post()
                .uri("/storage/v1/object/" + artworkBucket + "/" + encodedPath)
                .header("Content-Type", contentType)
                .header("x-upsert", "false")
                .body(fileBytes)
                .retrieve()
                .toBodilessEntity();

        return supabaseUrl
                + "/storage/v1/object/public/"
                + artworkBucket
                + "/"
                + encodedPath;
    }


    public void deleteAudio(String filePath) {

        String encodedPath =
                UriUtils.encodePath(filePath, StandardCharsets.UTF_8);

        restClient.delete()
                .uri("/storage/v1/object/" + bucket + "/" + encodedPath)
                .retrieve()
                .toBodilessEntity();
    }

}
