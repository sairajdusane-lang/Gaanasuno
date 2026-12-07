
package com.music_ingestion_service.demo.controller;

import com.music_ingestion_service.demo.dto.response.ExternalArtistResponse;
import com.music_ingestion_service.demo.service.external.ArtistMappingService;
import com.music_ingestion_service.demo.service.external.MusicBrainzService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpServerErrorException;

import java.util.List;

@RestController
@RequestMapping("/api/ingestion/artists")
public class ArtistSearchController {

    private static final Logger log =
            LoggerFactory.getLogger(ArtistSearchController.class);

    private final MusicBrainzService musicBrainzService;
    private final ArtistMappingService artistMappingService;

    public ArtistSearchController(
            MusicBrainzService musicBrainzService,
            ArtistMappingService artistMappingService
    ) {
        this.musicBrainzService = musicBrainzService;
        this.artistMappingService = artistMappingService;
    }

    @GetMapping("/search")
    public List<ExternalArtistResponse> searchArtists(
            @RequestParam String query
    ) {
        try {
            return artistMappingService.mapArtists(
                    musicBrainzService.searchArtists(query)
            );

        } catch (HttpServerErrorException.ServiceUnavailable ex) {
            log.warn(
                    "MusicBrainz is temporarily unavailable for artist search: {}",
                    query
            );

            return List.of();
        }
    }
}
