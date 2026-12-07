package com.music_catalog_service.demo.service;

import com.music_catalog_service.demo.dto.request.AddSongCreditRequest;
import com.music_catalog_service.demo.dto.request.CreateSongRequest;
import com.music_catalog_service.demo.dto.request.UpdateSongCreditRequest;
import com.music_catalog_service.demo.dto.request.UpdateSongRequest;
import com.music_catalog_service.demo.dto.response.SongCreditResponse;
import com.music_catalog_service.demo.dto.response.SongResponse;
import com.music_catalog_service.demo.enums.SongStatus;
import com.music_catalog_service.demo.model.Person;
import com.music_catalog_service.demo.model.Song;
import com.music_catalog_service.demo.model.SongCredit;
import com.music_catalog_service.demo.repository.PersonRepository;
import com.music_catalog_service.demo.repository.SongCreditRepository;
import com.music_catalog_service.demo.repository.SongRepository;
import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class SongService {

    private final SongRepository songRepository;
    private final PersonRepository personRepository;
    private final EntityManager entityManager;
    private final SongCreditRepository songCreditRepository;

    public SongService(
            SongRepository songRepository,
            PersonRepository personRepository,
            EntityManager entityManager,
            SongCreditRepository songCreditRepository
    ) {
        this.songRepository = songRepository;
        this.personRepository = personRepository;
        this.entityManager = entityManager;
        this.songCreditRepository = songCreditRepository;
    }

    public SongResponse createSong(CreateSongRequest request) {
        Song song = new Song();

        song.setTitle(request.title());
        song.setDescription(request.description());
        song.setDurationSeconds(request.durationSeconds());
        song.setReleaseDate(request.releaseDate());
        song.setLanguage(request.language());
        song.setGenre(request.genre());
        song.setCoverImageUrl(request.coverImageUrl());
        song.setStatus(SongStatus.DRAFT);

        addCredits(song, request);

        return mapToResponse(songRepository.save(song));
    }

    public SongResponse createPublishedSong(CreateSongRequest request) {
        Song song = new Song();

        song.setTitle(request.title());
        song.setDescription(request.description());
        song.setDurationSeconds(request.durationSeconds());
        song.setReleaseDate(request.releaseDate());
        song.setLanguage(request.language());
        song.setGenre(request.genre());
        song.setCoverImageUrl(request.coverImageUrl());

        // Distributor submissions are already admin-approved.
        song.setStatus(SongStatus.PUBLISHED);

        addCredits(song, request);

        return mapToResponse(songRepository.save(song));
    }

    @Transactional(readOnly = true)
    public SongResponse getSongById(Long id) {
        Song song = findSongById(id);
        return mapToResponse(song);
    }

    @Transactional(readOnly = true)
    public List<SongResponse> getAllSongs() {
        return songRepository.findByStatusOrderByCreatedAtDesc(SongStatus.PUBLISHED)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<SongResponse> searchSongs(String title) {
        return songRepository.findByTitleContainingIgnoreCase(title)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public SongResponse updateSong(Long id, UpdateSongRequest request) {
        Song song = findSongById(id);

        song.setTitle(request.title());
        song.setDescription(request.description());
        song.setDurationSeconds(request.durationSeconds());
        song.setReleaseDate(request.releaseDate());
        song.setLanguage(request.language());
        song.setGenre(request.genre());
        song.setCoverImageUrl(request.coverImageUrl());

        // Remove existing credits
        song.getCredits().clear();

        // Execute DELETE statements before inserting new credits
        entityManager.flush();

        // Add updated credits
        addCredits(song, request);

        return mapToResponse(songRepository.save(song));
    }

    public SongCreditResponse addSongCredit(
            Long songId,
            AddSongCreditRequest request
    ) {
        Song song = findSongById(songId);

        Person person = personRepository.findById(request.personId())
                .orElseThrow(() -> new RuntimeException(
                        "Person not found with ID: " + request.personId()
                ));

        boolean alreadyExists =
                songCreditRepository.existsBySongIdAndPersonIdAndRole(
                        songId,
                        request.personId(),
                        request.role()
                );

        if (alreadyExists) {
            throw new IllegalArgumentException(
                    "This artist already has this credit role for the song"
            );
        }

        SongCredit credit = new SongCredit();
        credit.setPerson(person);
        credit.setRole(request.role());

        song.addCredit(credit);

        songRepository.save(song);

        return mapCreditToResponse(credit);
    }

    public SongCreditResponse updateSongCredit(
            Long songId,
            Long creditId,
            UpdateSongCreditRequest request
    ) {
        Song song = findSongById(songId);

        SongCredit credit = songCreditRepository
                .findByIdAndSongId(creditId, songId)
                .orElseThrow(() -> new RuntimeException(
                        "Song credit not found"
                ));

        boolean sameCredit =
                credit.getPerson().getId().equals(request.personId())
                        && credit.getRole() == request.role();

        if (!sameCredit &&
                songCreditRepository.existsBySongIdAndPersonIdAndRole(
                        songId,
                        request.personId(),
                        request.role()
                )) {
            throw new IllegalArgumentException(
                    "This artist already has this credit role for the song"
            );
        }

        Person person = personRepository.findById(request.personId())
                .orElseThrow(() -> new RuntimeException(
                        "Person not found with ID: " + request.personId()
                ));

        credit.setPerson(person);
        credit.setRole(request.role());

        return mapCreditToResponse(
                songCreditRepository.save(credit)
        );
    }

    public void removeSongCredit(Long songId, Long creditId) {
        Song song = findSongById(songId);

        SongCredit credit = songCreditRepository
                .findByIdAndSongId(creditId, songId)
                .orElseThrow(() -> new RuntimeException(
                        "Song credit not found"
                ));

        song.getCredits().remove(credit);
    }

    public void deleteSong(Long id) {
        Song song = findSongById(id);
        songRepository.delete(song);
    }

    private void addCredits(Song song, CreateSongRequest request) {
        if (request.credits() == null) {
            return;
        }

        request.credits().forEach(creditRequest -> {
            Person person = personRepository.findById(creditRequest.personId())
                    .orElseThrow(() -> new RuntimeException(
                            "Person not found with ID: " + creditRequest.personId()
                    ));

            SongCredit credit = new SongCredit();
            credit.setPerson(person);
            credit.setRole(creditRequest.role());

            song.addCredit(credit);
        });
    }

    private void addCredits(Song song, UpdateSongRequest request) {
        if (request.credits() == null) {
            return;
        }

        request.credits().forEach(creditRequest -> {
            Person person = personRepository.findById(creditRequest.personId())
                    .orElseThrow(() -> new RuntimeException(
                            "Person not found with ID: " + creditRequest.personId()
                    ));

            SongCredit credit = new SongCredit();
            credit.setPerson(person);
            credit.setRole(creditRequest.role());

            song.addCredit(credit);
        });
    }

    private Song findSongById(Long id) {
        return songRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Song not found with ID: " + id
                ));
    }

    private SongResponse mapToResponse(Song song) {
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


    private SongCreditResponse mapCreditToResponse(SongCredit credit) {
        return new SongCreditResponse(
                credit.getId(),
                credit.getPerson().getId(),
                credit.getPerson().getName(),
                credit.getRole()
        );
    }

}