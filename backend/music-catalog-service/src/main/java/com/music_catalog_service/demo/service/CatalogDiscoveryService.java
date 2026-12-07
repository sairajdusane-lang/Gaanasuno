package com.music_catalog_service.demo.service;

import com.music_catalog_service.demo.dto.response.*;
import com.music_catalog_service.demo.enums.AlbumStatus;
import com.music_catalog_service.demo.enums.SongStatus;
import com.music_catalog_service.demo.enums.SongCreditRole;
import com.music_catalog_service.demo.enums.MusicGenre;
import com.music_catalog_service.demo.enums.MusicLanguage;
import com.music_catalog_service.demo.exception.ResourceNotFoundException;
import com.music_catalog_service.demo.model.*;
import com.music_catalog_service.demo.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class CatalogDiscoveryService {

    private final SongRepository songRepository;
    private final AlbumRepository albumRepository;
    private final PersonRepository personRepository;
    private final AlbumTrackRepository albumTrackRepository;

    public CatalogDiscoveryService(
            SongRepository songRepository,
            AlbumRepository albumRepository,
            PersonRepository personRepository,
            AlbumTrackRepository albumTrackRepository) {

        this.songRepository = songRepository;
        this.albumRepository = albumRepository;
        this.personRepository = personRepository;
        this.albumTrackRepository = albumTrackRepository;
    }

    // Browse published songs with optional filters
    public List<SongResponse> getPublishedSongs(
            MusicGenre genre,
            MusicLanguage language) {

        List<Song> songs;

        if (genre != null && language != null) {
            songs = songRepository
                    .findByStatusAndGenreAndLanguageOrderByReleaseDateDesc(
                            SongStatus.PUBLISHED, genre, language);

        } else if (genre != null) {
            songs = songRepository
                    .findByStatusAndGenreOrderByReleaseDateDesc(
                            SongStatus.PUBLISHED, genre);

        } else if (language != null) {
            songs = songRepository
                    .findByStatusAndLanguageOrderByReleaseDateDesc(
                            SongStatus.PUBLISHED, language);

        } else {
            songs = songRepository
                    .findByStatusOrderByReleaseDateDesc(SongStatus.PUBLISHED);
        }

        return songs.stream()
                .map(this::mapSongToResponse)
                .toList();
    }

    // Search published songs by title
    public List<SongResponse> searchPublishedSongs(String title) {

        return songRepository
                .findByStatusAndTitleContainingIgnoreCase(
                        SongStatus.PUBLISHED, title)
                .stream()
                .map(this::mapSongToResponse)
                .toList();
    }

    // Browse published albums with optional filters
    public List<AlbumResponse> getPublishedAlbums(
            MusicGenre genre,
            MusicLanguage language) {

        List<Album> albums;

        if (genre != null && language != null) {
            albums = albumRepository
                    .findByStatusAndGenreAndLanguageOrderByReleaseDateDesc(
                            AlbumStatus.PUBLISHED, genre, language);

        } else if (genre != null) {
            albums = albumRepository
                    .findByStatusAndGenreOrderByReleaseDateDesc(
                            AlbumStatus.PUBLISHED, genre);

        } else if (language != null) {
            albums = albumRepository
                    .findByStatusAndLanguageOrderByReleaseDateDesc(
                            AlbumStatus.PUBLISHED, language);

        } else {
            albums = albumRepository
                    .findByStatusOrderByReleaseDateDesc(
                            AlbumStatus.PUBLISHED);
        }

        return albums.stream()
                .map(this::mapAlbumToResponse)
                .toList();
    }

    // Get published album details with tracklist
    public AlbumDetailsResponse getPublishedAlbumDetails(Long albumId) {

        Album album = albumRepository.findById(albumId)
                .filter(a -> a.getStatus() == AlbumStatus.PUBLISHED)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Published album not found with ID: " + albumId));

        List<AlbumTrackResponse> tracks =
                albumTrackRepository
                        .findByAlbumIdOrderByTrackNumberAsc(albumId)
                        .stream()
                        .map(this::mapTrackToResponse)
                        .toList();

        return new AlbumDetailsResponse(
                album.getId(),
                album.getTitle(),
                album.getDescription(),
                album.getCoverImageUrl(),
                album.getReleaseDate(),
                album.getLanguage() == null ? null : album.getLanguage().name(),
                album.getGenre() == null ? null : album.getGenre().name(),
                tracks
        );
    }

    // Get artist profile and published music credits
    public PersonMusicResponse getPersonMusic(Long personId) {

        Person person = personRepository.findById(personId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Person not found with ID: " + personId));

        List<PersonSongCreditResponse> musicCredits =
                person.getSongCredits()
                        .stream()
                        .filter(credit ->
                                credit.getSong().getStatus() == SongStatus.PUBLISHED)
                        .map(credit -> new PersonSongCreditResponse(
                                credit.getSong().getId(),
                                credit.getSong().getTitle(),
                                credit.getRole().name()
                        ))
                        .toList();

        return new PersonMusicResponse(
                person.getId(),
                person.getName(),
                person.getBio(),
                person.getProfileImageUrl(),
                person.getRoles().stream()
                        .map(Enum::name)
                        .collect(java.util.stream.Collectors.toSet()),
                musicCredits
        );
    }

    private SongResponse mapSongToResponse(Song song) {

        List<SongCreditResponse> credits = song.getCredits()
                .stream()
                .map(credit -> new SongCreditResponse(
                        credit.getId(),
                        credit.getPerson().getId(),
                        credit.getPerson().getName(),
                        credit.getRole()
                ))
                .toList();

        return new SongResponse(
                song.getId(),
                song.getTitle(),
                song.getDescription(),
                song.getDurationSeconds(),
                song.getReleaseDate(),
                song.getLanguage(),
                song.getGenre(),
                song.getCoverImageUrl(),
                song.getStatus(),
                credits,
                song.getCreatedAt(),
                song.getUpdatedAt()
        );
    }

    private AlbumResponse mapAlbumToResponse(Album album) {

        return new AlbumResponse(
                album.getId(),
                album.getTitle(),
                album.getDescription(),
                album.getCoverImageUrl(),
                album.getReleaseDate(),
                album.getLanguage(),
                album.getGenre(),
                album.getStatus(),
                album.getCreatedAt(),
                album.getUpdatedAt()
        );
    }


    private AlbumTrackResponse mapTrackToResponse(AlbumTrack track) {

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


    private Pageable createPageable(
            int page, int size, String sortBy, String direction) {

        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Page must be >= 0 and size must be between 1 and 100");
        }

        if (!List.of("releaseDate", "title", "createdAt").contains(sortBy)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid sort field");
        }

        Sort.Direction sortDirection;

        try {
            sortDirection = Sort.Direction.fromString(direction);
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Direction must be asc or desc");
        }

        return PageRequest.of(
                page, size, Sort.by(sortDirection, sortBy));
    }

    public Page<SongResponse> getPublishedSongs(
            MusicGenre genre, MusicLanguage language,
            int page, int size, String sortBy, String direction) {

        Pageable pageable = createPageable(page, size, sortBy, direction);

        Page<Song> songs;

        if (genre != null && language != null) {
            songs = songRepository.findByStatusAndGenreAndLanguage(
                    SongStatus.PUBLISHED, genre, language, pageable);
        } else if (genre != null) {
            songs = songRepository.findByStatusAndGenre(
                    SongStatus.PUBLISHED, genre, pageable);
        } else if (language != null) {
            songs = songRepository.findByStatusAndLanguage(
                    SongStatus.PUBLISHED, language, pageable);
        } else {
            songs = songRepository.findByStatus(
                    SongStatus.PUBLISHED, pageable);
        }

        return songs.map(this::mapSongToResponse);
    }

    public Page<SongResponse> searchPublishedSongs(
            String title, int page, int size,
            String sortBy, String direction) {

        Pageable pageable = createPageable(page, size, sortBy, direction);

        return songRepository
                .findByStatusAndTitleContainingIgnoreCase(
                        SongStatus.PUBLISHED, title, pageable)
                .map(this::mapSongToResponse);
    }

    public Page<AlbumResponse> getPublishedAlbums(
            MusicGenre genre, MusicLanguage language,
            int page, int size, String sortBy, String direction) {

        Pageable pageable = createPageable(page, size, sortBy, direction);

        Page<Album> albums;

        if (genre != null && language != null) {
            albums = albumRepository.findByStatusAndGenreAndLanguage(
                    AlbumStatus.PUBLISHED, genre, language, pageable);
        } else if (genre != null) {
            albums = albumRepository.findByStatusAndGenre(
                    AlbumStatus.PUBLISHED, genre, pageable);
        } else if (language != null) {
            albums = albumRepository.findByStatusAndLanguage(
                    AlbumStatus.PUBLISHED, language, pageable);
        } else {
            albums = albumRepository.findByStatus(
                    AlbumStatus.PUBLISHED, pageable);
        }

        return albums.map(this::mapAlbumToResponse);
    }


    public AlbumDetailsResponse getAlbumDetailsForEditing(Long albumId) {

        Album album = albumRepository.findById(albumId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Album not found with id: " + albumId
                ));

        List<AlbumTrackResponse> tracks = albumTrackRepository
                .findByAlbumIdOrderByTrackNumberAsc(albumId)
                .stream()
                .map(this::mapTrackToResponse)
                .toList();

        return new AlbumDetailsResponse(
                album.getId(),
                album.getTitle(),
                album.getDescription(),
                album.getCoverImageUrl(),
                album.getReleaseDate(),
                album.getLanguage() == null ? null : album.getLanguage().name(),
                album.getGenre() == null ? null : album.getGenre().name(),
                tracks
        );
    }

}
