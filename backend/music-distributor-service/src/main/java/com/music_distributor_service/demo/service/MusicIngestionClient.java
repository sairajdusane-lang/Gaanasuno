package com.music_distributor_service.demo.service;
import com.music_distributor_service.demo.dto.response.ExternalArtistResponse;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;

@Service
public class MusicIngestionClient {

    private final RestClient musicIngestionRestClient;

    public MusicIngestionClient(RestClient musicIngestionRestClient) {
        this.musicIngestionRestClient = musicIngestionRestClient;
    }


    public List<ExternalArtistResponse> searchArtists(String query) {
        try {
            ExternalArtistResponse[] response = musicIngestionRestClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/api/ingestion/artists/search")
                            .queryParam("query", query)
                            .build())
                    .retrieve()
                    .body(ExternalArtistResponse[].class);

            return response == null ? List.of() : List.of(response);

        } catch (org.springframework.web.client.RestClientException ex) {
            System.err.println(
                    "MusicBrainz artist search failed for '" + query
                            + "'. Artist will require manual resolution. "
                            + ex.getMessage()
            );

            return List.of();
        }
    }

}