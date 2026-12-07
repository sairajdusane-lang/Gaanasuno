package com.music_catalog_service.demo.service;
import com.music_catalog_service.demo.dto.request.AddAlbumTrackRequest;
import com.music_catalog_service.demo.dto.request.UpdateAlbumTrackRequest;
import com.music_catalog_service.demo.dto.response.AlbumTrackResponse;
import com.music_catalog_service.demo.dto.response.SongCreditResponse;
import com.music_catalog_service.demo.exception.ResourceNotFoundException;
import com.music_catalog_service.demo.model.Album;
import com.music_catalog_service.demo.model.AlbumTrack;
import com.music_catalog_service.demo.model.Song;
import com.music_catalog_service.demo.repository.AlbumRepository;
import com.music_catalog_service.demo.repository.AlbumTrackRepository;
import com.music_catalog_service.demo.repository.SongRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class AlbumTrackService {

    private final AlbumTrackRepository albumTrackRepository;
    private final AlbumRepository albumRepository;
    private final SongRepository songRepository;

    public AlbumTrackService(
            AlbumTrackRepository albumTrackRepository,
            AlbumRepository albumRepository,
            SongRepository songRepository) {

        this.albumTrackRepository = albumTrackRepository;
        this.albumRepository = albumRepository;
        this.songRepository = songRepository;
    }

    public AlbumTrackResponse addTrack(
            Long albumId,
            AddAlbumTrackRequest request) {

        Album album = albumRepository.findById(albumId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Album not found with ID: " + albumId));

        Song song = songRepository.findById(request.songId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Song not found with ID: " + request.songId()));

        if (albumTrackRepository.existsByAlbumIdAndTrackNumber(
                albumId, request.trackNumber())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Track number " + request.trackNumber()
                            + " is already occupied in this album");
        }

        AlbumTrack track = new AlbumTrack();
        track.setAlbum(album);
        track.setSong(song);
        track.setTrackNumber(request.trackNumber());

        return mapToResponse(albumTrackRepository.save(track));
    }

    @Transactional(readOnly = true)
    public List<AlbumTrackResponse> getAlbumTracks(Long albumId) {

        if (!albumRepository.existsById(albumId)) {
            throw new ResourceNotFoundException(
                    "Album not found with ID: " + albumId);
        }

        return albumTrackRepository
                .findByAlbumIdOrderByTrackNumberAsc(albumId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public AlbumTrackResponse updateTrack(
            Long albumId,
            Long trackId,
            UpdateAlbumTrackRequest request) {

        AlbumTrack track = findTrack(albumId, trackId);

        if (albumTrackRepository.existsByAlbumIdAndTrackNumberAndIdNot(
                albumId, request.trackNumber(), trackId)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Track number " + request.trackNumber()
                            + " is already occupied in this album");
        }

        track.setTrackNumber(request.trackNumber());

        return mapToResponse(albumTrackRepository.save(track));
    }

    public void removeTrack(Long albumId, Long trackId) {

        AlbumTrack track = findTrack(albumId, trackId);

        // Removes only the album-track relationship.
        // The actual song remains in the catalog.
        albumTrackRepository.delete(track);
    }

    private AlbumTrack findTrack(Long albumId, Long trackId) {

        AlbumTrack track = albumTrackRepository.findById(trackId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Album track not found with ID: " + trackId));

        if (!track.getAlbum().getId().equals(albumId)) {
            throw new ResourceNotFoundException(
                    "Track " + trackId + " does not belong to album " + albumId);
        }

        return track;
    }


    private AlbumTrackResponse mapToResponse(AlbumTrack track) {

        List<SongCreditResponse> credits = track.getSong()
                .getCredits()
                .stream()
                .map(credit -> new SongCreditResponse(
                        credit.getId(),
                        credit.getPerson().getId(),
                        credit.getPerson().getName(),
                        credit.getRole()
                ))
                .toList();

        return new AlbumTrackResponse(
                track.getId(),
                track.getSong().getId(),
                track.getSong().getTitle(),
                track.getSong().getDurationSeconds(),
                track.getTrackNumber(),
                credits
        );
    }

}

