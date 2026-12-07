package com.music_distributor_service.demo.service;

import com.music_distributor_service.demo.dto.request.*;
import com.music_distributor_service.demo.dto.response.*;
import com.music_distributor_service.demo.enums.TrackArtistCreditRole;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Set;

@Service
public class MusicCatalogClient {

    private final RestClient musicCatalogRestClient;

    public MusicCatalogClient(RestClient musicCatalogRestClient) {
        this.musicCatalogRestClient = musicCatalogRestClient;
    }

    public PersonResponse getPerson(Long personId) {
        try {
            return musicCatalogRestClient.get()
                    .uri("/api/catalog/people/{id}", personId)
                    .retrieve()
                    .body(PersonResponse.class);

        } catch (HttpClientErrorException.NotFound ex) {
            throw new IllegalArgumentException(
                    "Music Catalog person not found with ID: " + personId
            );
        }
    }

    public CatalogAlbumResponse createAlbum(CatalogAlbumRequest request) {
        return musicCatalogRestClient.post()
                .uri("/api/catalog/albums/publish")
                .body(request)
                .retrieve()
                .body(CatalogAlbumResponse.class);
    }

    public CatalogSongResponse createSong(CatalogSongRequest request) {
        return musicCatalogRestClient.post()
                .uri("/api/catalog/songs/publish")
                .body(request)
                .retrieve()
                .body(CatalogSongResponse.class);
    }

    public CatalogAlbumTrackResponse addAlbumTrack(
            Long albumId,
            CatalogAlbumTrackRequest request
    ) {
        return musicCatalogRestClient.post()
                .uri("/api/catalog/albums/{albumId}/tracks", albumId)
                .body(request)
                .retrieve()
                .body(CatalogAlbumTrackResponse.class);
    }

    public PersonResponse createOrGetMusicBrainzPerson(
            String musicBrainzId,
            String name
    ) {
        MusicBrainzPersonRequest request =
                new MusicBrainzPersonRequest(musicBrainzId, name);

        return musicCatalogRestClient.post()
                .uri("/api/catalog/people/musicbrainz")
                .body(request)
                .retrieve()
                .body(PersonResponse.class);
    }

    public List<PersonResponse> searchPeople(String name) {
        PersonResponse[] response = musicCatalogRestClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/api/catalog/people/search")
                        .queryParam("name", name)
                        .build())
                .retrieve()
                .body(PersonResponse[].class);

        return response == null ? List.of() : List.of(response);
    }


    public CatalogAlbumResponse updateAlbum(
            Long albumId,
            CatalogAlbumRequest request) {

        return musicCatalogRestClient.put()
                .uri("/api/catalog/albums/{id}", albumId)
                .body(request)
                .retrieve()
                .body(CatalogAlbumResponse.class);
    }


    public CatalogSongResponse updateSong(
            Long songId,
            CatalogSongRequest request) {

        return musicCatalogRestClient.put()
                .uri("/api/catalog/songs/{id}", songId)
                .body(request)
                .retrieve()
                .body(CatalogSongResponse.class);
    }


    public void removeAlbumTrack(Long albumId, Long albumTrackId) {
        musicCatalogRestClient.delete()
                .uri("/api/catalog/albums/{albumId}/tracks/{trackId}",
                        albumId, albumTrackId)
                .retrieve()
                .toBodilessEntity();
    }


    public void removeSongCredit(Long songId, Long creditId) {
        musicCatalogRestClient.delete()
                .uri("/api/catalog/songs/{songId}/credits/{creditId}",
                        songId, creditId)
                .retrieve()
                .toBodilessEntity();
    }



    public List<CatalogSongCreditResponse> getSongCredits(Long songId) {

        CatalogSongResponse response = musicCatalogRestClient.get()
                .uri("/api/catalog/songs/{id}", songId)
                .retrieve()
                .body(CatalogSongResponse.class);

        if (response == null || response.credits() == null) {
            return List.of();
        }

        return response.credits();
    }


    public void updateSongCredit(
            Long songId,
            Long creditId,
            Long personId,
            TrackArtistCreditRole role) {

        UpdateSongCreditRequest request =
                new UpdateSongCreditRequest(personId, role);

        musicCatalogRestClient.put()
                .uri("/api/catalog/songs/{songId}/credits/{creditId}",
                        songId, creditId)
                .body(request)
                .retrieve()
                .toBodilessEntity();
    }



    public PersonResponse createPerson(
            String artistName,
            TrackArtistCreditRole role) {

        CreateCatalogPersonRequest request =
                new CreateCatalogPersonRequest(
                        artistName.trim(),
                        null,
                        null,
                        Set.of(role.name())
                );

        return musicCatalogRestClient.post()
                .uri("/api/catalog/people")
                .body(request)
                .retrieve()
                .body(PersonResponse.class);
    }



    public void addSongCredit(
            Long songId,
            Long personId,
            TrackArtistCreditRole role) {

        AddSongCreditRequest request =
                new AddSongCreditRequest(personId, role);

        musicCatalogRestClient.post()
                .uri("/api/catalog/songs/{songId}/credits", songId)
                .body(request)
                .retrieve()
                .toBodilessEntity();
    }



}