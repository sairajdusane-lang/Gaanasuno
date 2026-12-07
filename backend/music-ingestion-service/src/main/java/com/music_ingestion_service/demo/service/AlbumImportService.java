package com.music_ingestion_service.demo.service;

import com.music_ingestion_service.demo.dto.extrernal.*;
import com.music_ingestion_service.demo.dto.request.*;
import com.music_ingestion_service.demo.dto.response.*;
import com.music_ingestion_service.demo.service.external.CoverArtArchiveService;
import com.music_ingestion_service.demo.service.external.MusicBrainzService;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class AlbumImportService {

    private final MusicBrainzService musicBrainzService;
    private final ArtistResolutionService artistResolutionService;
    private final MusicImportService musicImportService;
    private final RestClient musicCatalogRestClient;
    private final CoverArtArchiveService coverArtArchiveService;

    public AlbumImportService(
            MusicBrainzService musicBrainzService,
            ArtistResolutionService artistResolutionService,
            MusicImportService musicImportService,
            RestClient musicCatalogRestClient, CoverArtArchiveService coverArtArchiveService) {

        this.musicBrainzService = musicBrainzService;
        this.artistResolutionService = artistResolutionService;
        this.musicImportService = musicImportService;
        this.musicCatalogRestClient = musicCatalogRestClient;
        this.coverArtArchiveService = coverArtArchiveService;
    }

    public void importAlbum(String releaseId, Long importId) {

        Long catalogAlbumId = null;
        List<String> failures = new ArrayList<>();

        try {
            musicImportService.markInProgress(importId);

            // 1. Fetch album details from MusicBrainz.
            MusicBrainzReleaseDetailsResponse release =
                    musicBrainzService.getAlbumDetails(releaseId);

            if (release == null) {
                throw new RuntimeException(
                        "MusicBrainz returned no album details."
                );
            }

            // Validate that the release contains tracks before creating the album.
            boolean hasTracks = release.media() != null &&
                    release.media().stream()
                            .anyMatch(media ->
                                    media.tracks() != null &&
                                            !media.tracks().isEmpty()
                            );

            if (!hasTracks) {
                throw new RuntimeException(
                        "This album has no tracks available to import."
                );
            }

            String coverImageUrl =
                    coverArtArchiveService.getFrontCoverUrl(releaseId);

            // 2. Create album in Music Catalog.
            CatalogCreateAlbumRequest albumRequest =
                    new CatalogCreateAlbumRequest(
                            release.title(),
                            null,
                            coverImageUrl,
                            parseDate(release.date()),
                            null,
                            null
                    );

            CatalogAlbumResponse createdAlbum = musicCatalogRestClient
                    .post()
                    .uri("/api/catalog/albums")
                    .body(albumRequest)
                    .retrieve()
                    .body(CatalogAlbumResponse.class);

            if (createdAlbum == null || createdAlbum.id() == null) {
                throw new RuntimeException(
                        "Failed to create album in Music Catalog."
                );
            }

            catalogAlbumId = createdAlbum.id();

            // 3. Process album tracks.
            int trackNumber = 0;

            if (release.media() != null) {
                for (MusicBrainzMedia media : release.media()) {

                    if (media.tracks() == null) {
                        continue;
                    }

                    for (MusicBrainzTrack track : media.tracks()) {

                        trackNumber++;

                        try {
                            importTrack(
                                    release,
                                    track,
                                    catalogAlbumId,
                                    trackNumber
                            );
                        } catch (Exception exception) {
                            failures.add(
                                    "Track " + trackNumber + " (" +
                                            track.title() + "): " +
                                            exception.getMessage()
                            );
                        }
                    }
                }
            }

            // 4. Update import history.
            if (failures.isEmpty()) {
                musicImportService.markSuccess(
                        importId,
                        catalogAlbumId,
                        "Album and all tracks imported successfully."
                );
            } else {
                musicImportService.markPartiallyImported(
                        importId,
                        catalogAlbumId,
                        String.join("; ", failures)
                );
            }

        } catch (Exception exception) {

            musicImportService.markFailed(
                    importId,
                    exception.getMessage() != null
                            ? exception.getMessage()
                            : "Album import failed."
            );
        }
    }

    private void importTrack(
            MusicBrainzReleaseDetailsResponse release,
            MusicBrainzTrack track,
            Long catalogAlbumId,
            Integer trackNumber) {

        MusicBrainzRecording recording = track.recording();

        String songTitle = track.title();

        Integer durationSeconds = track.length() != null
                ? track.length() / 1000
                : recording != null && recording.length() != null
                ? recording.length() / 1000
                : null;

        List<CatalogSongCreditRequest> credits = new ArrayList<>();

        // Resolve recording artists and assign SINGER credits.
        if (recording != null && recording.artistCredit() != null) {

            for (MusicBrainzArtistCredit artistCredit :
                    recording.artistCredit()) {

                if (artistCredit.artist() == null) {
                    continue;
                }

                MusicBrainzArtist artist = artistCredit.artist();

                MusicBrainzArtistResponse artistResponse =
                        new MusicBrainzArtistResponse(
                                artist.id(),
                                artist.name(),
                                null,
                                null
                        );

                Long personId =
                        artistResolutionService.resolveArtist(artistResponse);

                credits.add(
                        new CatalogSongCreditRequest(personId, "SINGER")
                );
            }
        }

        // Create song in Music Catalog.
        CatalogCreateSongRequest songRequest =
                new CatalogCreateSongRequest(
                        songTitle,
                        null,
                        durationSeconds,
                        parseDate(release.date()),
                        null,
                        null,
                        credits
                );

        CatalogSongResponse createdSong = musicCatalogRestClient
                .post()
                .uri("/api/catalog/songs")
                .body(songRequest)
                .retrieve()
                .body(CatalogSongResponse.class);

        if (createdSong == null || createdSong.id() == null) {
            throw new RuntimeException(
                    "Failed to create song: " + songTitle
            );
        }

        // Add song to album tracklist.
        CatalogAddAlbumTrackRequest trackRequest =
                new CatalogAddAlbumTrackRequest(
                        createdSong.id(),
                        trackNumber
                );

        CatalogAlbumTrackResponse addedTrack = musicCatalogRestClient
                .post()
                .uri("/api/catalog/albums/{albumId}/tracks", catalogAlbumId)
                .body(trackRequest)
                .retrieve()
                .body(CatalogAlbumTrackResponse.class);

        if (addedTrack == null || addedTrack.id() == null) {
            throw new RuntimeException(
                    "Failed to add song to album tracklist: " + songTitle
            );
        }
    }

    private LocalDate parseDate(String date) {

        if (date == null || date.length() < 10) {
            return null;
        }

        try {
            return LocalDate.parse(date.substring(0, 10));
        } catch (Exception exception) {
            return null;
        }
    }
}