
package com.playlist_service.demo.service;

import com.playlist_service.demo.dto.response.AlbumTrackResponse;
import com.playlist_service.demo.dto.response.CatalogAlbumResponse;
import com.playlist_service.demo.dto.response.CatalogSongResponse;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;

import java.util.Arrays;
import java.util.List;

@Service
public class MusicCatalogClient {

    private final RestClient musicCatalogRestClient;

    public MusicCatalogClient(RestClient musicCatalogRestClient) {
        this.musicCatalogRestClient = musicCatalogRestClient;
    }

    public CatalogSongResponse getSong(Long songId) {
        try {
            return musicCatalogRestClient.get()
                    .uri("/api/catalog/songs/{id}", songId)
                    .retrieve()
                    .body(CatalogSongResponse.class);

        } catch (HttpClientErrorException.NotFound ex) {
            throw new IllegalArgumentException(
                    "Music Catalog song not found with ID: " + songId
            );
        }
    }

    public List<AlbumTrackResponse> getAlbumTracks(Long albumId) {
        try {
            AlbumTrackResponse[] response = musicCatalogRestClient.get()
                    .uri("/api/catalog/albums/{id}/tracks", albumId)
                    .retrieve()
                    .body(AlbumTrackResponse[].class);

            return response == null
                    ? List.of()
                    : Arrays.asList(response);

        } catch (HttpClientErrorException.NotFound ex) {
            throw new IllegalArgumentException(
                    "Music Catalog album not found with ID: " + albumId
            );
        }
    }


    public CatalogAlbumResponse getAlbum(Long albumId) {
        try {
            return musicCatalogRestClient.get()
                    .uri("/api/catalog/albums/{id}", albumId)
                    .retrieve()
                    .body(CatalogAlbumResponse.class);

        } catch (HttpClientErrorException.NotFound ex) {
            throw new IllegalArgumentException(
                    "Music Catalog album not found with ID: " + albumId
            );
        }
    }

}
