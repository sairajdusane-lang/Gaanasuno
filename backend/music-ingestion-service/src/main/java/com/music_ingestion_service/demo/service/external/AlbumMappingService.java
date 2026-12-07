package com.music_ingestion_service.demo.service.external;
import com.music_ingestion_service.demo.dto.extrernal.*;
import com.music_ingestion_service.demo.dto.response.AlbumPreviewResponse;
import com.music_ingestion_service.demo.dto.response.ExternalAlbumResponse;
import com.music_ingestion_service.demo.dto.response.ExternalSongResponse;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class AlbumMappingService {
    private final CoverArtArchiveService coverArtArchiveService;

    public AlbumMappingService(CoverArtArchiveService coverArtArchiveService) {
        this.coverArtArchiveService = coverArtArchiveService;
    }

    public List<ExternalAlbumResponse> mapAlbums(
            MusicBrainzAlbumSearchResponse response) {

        return response.releases()
                .stream()
                .map(release -> new ExternalAlbumResponse(
                        release.id(),
                        release.title(),
                        null,
                        parseDate(release.date()),
                        release.country(),
                        release.trackCount(),
                        null
                ))
                .toList();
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

    public AlbumPreviewResponse mapAlbumDetails(
            MusicBrainzReleaseDetailsResponse release
    ) {
        String artistName = release.artistCredit() == null
                ? null
                : release.artistCredit().stream()
                .map(MusicBrainzArtistCredit::name)
                .filter(name -> name != null && !name.isBlank())
                .collect(java.util.stream.Collectors.joining(", "));

        List<ExternalSongResponse> tracks = new ArrayList<>();

        if (release.media() != null) {
            for (MusicBrainzMedia media : release.media()) {
                if (media.tracks() == null) {
                    continue;
                }

                for (MusicBrainzTrack track : media.tracks()) {
                    MusicBrainzRecording recording = track.recording();

                    String songId = recording != null && recording.id() != null
                            ? recording.id()
                            : track.id();

                    String songTitle = track.title();

                    Integer durationSeconds = track.length() != null
                            ? track.length() / 1000
                            : recording != null && recording.length() != null
                            ? recording.length() / 1000
                            : null;

                    tracks.add(new ExternalSongResponse(
                            songId,
                            songTitle,
                            durationSeconds,
                            track.position(),
                            artistName
                    ));
                }
            }
        }

        String coverArtUrl =
                coverArtArchiveService.getFrontCoverUrl(release.id());

        return new AlbumPreviewResponse(
                release.id(),
                release.title(),
                artistName,
                release.date(),
                release.country(),
                coverArtUrl,
                tracks
        );
    }
}
