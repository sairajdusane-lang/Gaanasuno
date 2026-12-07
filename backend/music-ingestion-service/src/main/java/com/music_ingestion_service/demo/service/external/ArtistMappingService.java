package com.music_ingestion_service.demo.service.external;
import com.music_ingestion_service.demo.dto.extrernal.MusicBrainzArtistSearchResponse;
import com.music_ingestion_service.demo.dto.response.ExternalArtistResponse;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ArtistMappingService {

    public List<ExternalArtistResponse> mapArtists(
            MusicBrainzArtistSearchResponse response) {

        return response.artists()
                .stream()
                .map(artist -> new ExternalArtistResponse(
                        artist.id(),
                        artist.name(),
                        artist.disambiguation(),
                        artist.country()
                ))
                .toList();
    }
}