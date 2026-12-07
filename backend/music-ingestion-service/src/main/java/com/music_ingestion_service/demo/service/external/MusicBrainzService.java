
package com.music_ingestion_service.demo.service.external;

import com.music_ingestion_service.demo.dto.extrernal.MusicBrainzAlbumSearchResponse;
import com.music_ingestion_service.demo.dto.extrernal.MusicBrainzArtistSearchResponse;
import com.music_ingestion_service.demo.dto.extrernal.MusicBrainzRecordingSearchResponse;
import com.music_ingestion_service.demo.dto.extrernal.MusicBrainzReleaseDetailsResponse;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestClient;

import java.util.function.Supplier;

@Service
public class MusicBrainzService {

    private final RestClient musicBrainzRestClient;

    private static final int MAX_ATTEMPTS = 3;

    public MusicBrainzService(RestClient musicBrainzRestClient) {
        this.musicBrainzRestClient = musicBrainzRestClient;
    }

    public MusicBrainzArtistSearchResponse searchArtists(String query) {

        return executeWithRetry(() ->
                musicBrainzRestClient.get()
                        .uri(uriBuilder -> uriBuilder
                                .path("/artist/")
                                .queryParam("query", query)
                                .queryParam("fmt", "json")
                                .queryParam("limit", 10)
                                .build())
                        .retrieve()
                        .body(MusicBrainzArtistSearchResponse.class)
        );
    }

    public MusicBrainzAlbumSearchResponse searchAlbums(String query) {

        return executeWithRetry(() ->
                musicBrainzRestClient.get()
                        .uri(uriBuilder -> uriBuilder
                                .path("/release/")
                                .queryParam("query", query)
                                .queryParam("fmt", "json")
                                .queryParam("limit", 10)
                                .build())
                        .retrieve()
                        .body(MusicBrainzAlbumSearchResponse.class)
        );
    }

    public MusicBrainzRecordingSearchResponse searchSongs(String query) {

        return executeWithRetry(() ->
                musicBrainzRestClient.get()
                        .uri(uriBuilder -> uriBuilder
                                .path("/recording/")
                                .queryParam("query", query)
                                .queryParam("fmt", "json")
                                .queryParam("limit", 10)
                                .build())
                        .retrieve()
                        .body(MusicBrainzRecordingSearchResponse.class)
        );
    }

    public MusicBrainzReleaseDetailsResponse getAlbumDetails(String releaseId) {

        return executeWithRetry(() ->
                musicBrainzRestClient.get()
                        .uri(uriBuilder -> uriBuilder
                                .path("/release/{releaseId}")
                                .queryParam("inc", "recordings+artists")
                                .queryParam("fmt", "json")
                                .build(releaseId))
                        .retrieve()
                        .body(MusicBrainzReleaseDetailsResponse.class)
        );
    }

    private <T> T executeWithRetry(Supplier<T> request) {

        for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {

            try {
                return request.get();

            } catch (HttpServerErrorException.ServiceUnavailable exception) {

                if (attempt == MAX_ATTEMPTS) {
                    throw new RuntimeException(
                            "MusicBrainz is temporarily unavailable after "
                                    + MAX_ATTEMPTS
                                    + " attempts. Please try again later.",
                            exception
                    );
                }

                long delayMillis = attempt * 2000L;

                System.err.println(
                        "MusicBrainz returned 503. Retrying in "
                                + delayMillis
                                + " ms. Attempt "
                                + (attempt + 1)
                                + " of "
                                + MAX_ATTEMPTS
                );

                try {
                    Thread.sleep(delayMillis);

                } catch (InterruptedException interruptedException) {
                    Thread.currentThread().interrupt();

                    throw new RuntimeException(
                            "MusicBrainz retry was interrupted.",
                            interruptedException
                    );
                }
            }
        }

        throw new RuntimeException("MusicBrainz request failed.");
    }
}
