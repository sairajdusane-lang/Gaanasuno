package com.music_ingestion_service.demo.service.external;
import com.music_ingestion_service.demo.dto.extrernal.MusicBrainzRecordingResponse;
import com.music_ingestion_service.demo.dto.extrernal.MusicBrainzRecordingSearchResponse;
import com.music_ingestion_service.demo.dto.response.ExternalSongResponse;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SongMappingService {

    public List<ExternalSongResponse> mapSearchResults(
            MusicBrainzRecordingSearchResponse response) {

        if (response == null || response.recordings() == null) {
            return List.of();
        }

        return response.recordings()
                .stream()
                .map(this::mapRecording)
                .toList();
    }

    private ExternalSongResponse mapRecording(
            MusicBrainzRecordingResponse recording) {

        String artistName = null;

        if (recording.artistCredit() != null) {
            artistName = recording.artistCredit()
                    .stream()
                    .map(credit -> credit.name())
                    .filter(name -> name != null && !name.isBlank())
                    .reduce((first, second) -> first + ", " + second)
                    .orElse(null);
        }

        Integer durationSeconds = recording.length() == null
                ? null
                : recording.length() / 1000;

        return new ExternalSongResponse(
                recording.id(),
                recording.title(),
                durationSeconds,
                null,
                artistName
        );
    }
}