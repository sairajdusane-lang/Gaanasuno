package com.music_ingestion_service.demo.service.external;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Service
public class CoverArtArchiveService {

    private final RestClient coverArtArchiveRestClient;
    private final ObjectMapper objectMapper;

    public CoverArtArchiveService(RestClient coverArtArchiveRestClient, ObjectMapper objectMapper) {
        this.coverArtArchiveRestClient = coverArtArchiveRestClient;
        this.objectMapper = objectMapper;
    }

    public String getFrontCoverUrl(String releaseId) {

        try {
            String response = coverArtArchiveRestClient.get()
                    .uri("/release/" + releaseId)
                    .retrieve()
                    .body(String.class);

            if (response == null || response.isBlank()) {
                return null;
            }

            JsonNode root = objectMapper.readTree(response);

            JsonNode images = root.path("images");

            if (!images.isArray()) {
                return null;
            }

            for (JsonNode image : images) {
                if (image.path("front").asBoolean(false)) {
                    return image.path("image").asText(null);
                }
            }

            return null;

        } catch (HttpClientErrorException.NotFound e) {
            return null;
        } catch (Exception e) {
            System.err.println("Cover Art Archive request failed: " + e.getMessage());
            return null;
        }
    }
}
