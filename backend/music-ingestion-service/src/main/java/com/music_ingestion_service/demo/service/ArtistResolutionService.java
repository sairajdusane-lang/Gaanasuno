package com.music_ingestion_service.demo.service;

import com.music_ingestion_service.demo.dto.extrernal.MusicBrainzArtistResponse;
import com.music_ingestion_service.demo.dto.request.CatalogCreatePersonRequest;
import com.music_ingestion_service.demo.dto.response.CatalogPersonResponse;
import com.music_ingestion_service.demo.model.ArtistMapping;
import com.music_ingestion_service.demo.repository.ArtistMappingRepository;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Set;

@Service
public class ArtistResolutionService {

    private final RestClient musicCatalogRestClient;
    private final ArtistMappingRepository artistMappingRepository;

    public ArtistResolutionService(
            RestClient musicCatalogRestClient,
            ArtistMappingRepository artistMappingRepository) {

        this.musicCatalogRestClient = musicCatalogRestClient;
        this.artistMappingRepository = artistMappingRepository;
    }

    public Long resolveArtist(MusicBrainzArtistResponse artist) {

        // 1. Check whether this MusicBrainz artist is already mapped.
        ArtistMapping existingMapping = artistMappingRepository
                .findByMusicBrainzArtistId(artist.id())
                .orElse(null);

        if (existingMapping != null) {
            return existingMapping.getCatalogPersonId();
        }

        // 2. Search Music Catalog using the artist's name.
        List<CatalogPersonResponse> people = musicCatalogRestClient
                .get()
                .uri(uriBuilder -> uriBuilder
                        .path("/api/catalog/people/search")
                        .queryParam("name", artist.name())
                        .build())
                .retrieve()
                .body(new ParameterizedTypeReference<List<CatalogPersonResponse>>() {});

        // 3. Reuse an exact name match if one exists.
        if (people != null) {
            for (CatalogPersonResponse person : people) {

                if (person.name() != null
                        && person.name().equalsIgnoreCase(artist.name())) {

                    saveMapping(artist, person.id());

                    return person.id();
                }
            }
        }

        // 4. Otherwise, create a new person in Music Catalog.
        CatalogCreatePersonRequest request =
                new CatalogCreatePersonRequest(
                        artist.name(),
                        null,
                        null,
                        Set.of()
                );

        CatalogPersonResponse createdPerson = musicCatalogRestClient
                .post()
                .uri("/api/catalog/people")
                .body(request)
                .retrieve()
                .body(CatalogPersonResponse.class);

        if (createdPerson == null || createdPerson.id() == null) {
            throw new RuntimeException(
                    "Failed to create artist in Music Catalog: " + artist.name()
            );
        }

        // 5. Save the MusicBrainz-to-Catalog mapping.
        saveMapping(artist, createdPerson.id());

        return createdPerson.id();
    }

    private void saveMapping(
            MusicBrainzArtistResponse artist,
            Long catalogPersonId) {

        ArtistMapping mapping = new ArtistMapping(
                artist.id(),
                catalogPersonId,
                artist.name()
        );

        artistMappingRepository.save(mapping);
    }
}