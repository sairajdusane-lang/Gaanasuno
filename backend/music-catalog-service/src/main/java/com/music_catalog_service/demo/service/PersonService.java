package com.music_catalog_service.demo.service;

import com.music_catalog_service.demo.dto.request.CreatePersonRequest;
import com.music_catalog_service.demo.dto.request.MusicBrainzPersonRequest;
import com.music_catalog_service.demo.dto.request.UpdatePersonRequest;
import com.music_catalog_service.demo.dto.response.ArtistAlbumResponse;
import com.music_catalog_service.demo.dto.response.PersonResponse;
import com.music_catalog_service.demo.exception.ResourceNotFoundException;
import com.music_catalog_service.demo.model.AlbumTrack;
import com.music_catalog_service.demo.model.Person;
import com.music_catalog_service.demo.repository.AlbumTrackRepository;
import com.music_catalog_service.demo.repository.PersonRepository;
import com.music_catalog_service.demo.repository.SongCreditRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.stream.Collectors;


@Service
@Transactional
public class PersonService {
    private final PersonRepository personRepository;
    private final SongCreditRepository songCreditRepository;
    private final AlbumTrackRepository albumTrackRepository;

    public PersonService(PersonRepository personRepository, SongCreditRepository songCreditRepository, AlbumTrackRepository albumTrackRepository) {
        this.personRepository = personRepository;
        this.songCreditRepository = songCreditRepository;
        this.albumTrackRepository = albumTrackRepository;
    }

    public PersonResponse createPerson(CreatePersonRequest request) {

        Person person = Person.builder()
                .name(request.name().trim())
                .bio(request.bio())
                .profileImageUrl(request.profileImageUrl())
                .roles(request.roles() == null
                        ? new HashSet<>()
                        : new HashSet<>(request.roles()))
                .build();

        Person savedPerson = personRepository.save(person);

        return mapToResponse(savedPerson);
    }

    public PersonResponse createOrGetMusicBrainzPerson(
            MusicBrainzPersonRequest request
    ) {
        if (request.musicBrainzId() == null || request.musicBrainzId().isBlank()) {
            throw new IllegalArgumentException("MusicBrainz ID is required");
        }

        if (request.name() == null || request.name().isBlank()) {
            throw new IllegalArgumentException("Artist name is required");
        }

        // Reuse an artist already linked to MusicBrainz
        return personRepository.findByMusicBrainzId(request.musicBrainzId())
                .map(this::mapToResponse)
                .orElseGet(() -> {
                    Person person = Person.builder()
                            .name(request.name().trim())
                            .roles(new HashSet<>())
                            .build();

                    person.setMusicBrainzId(request.musicBrainzId());

                    Person savedPerson = personRepository.save(person);

                    return mapToResponse(savedPerson);
                });
    }

    @Transactional(readOnly = true)
    public PersonResponse getPersonById(Long id) {

        Person person = findPersonById(id);

        return mapToResponse(person);
    }


    @Transactional(readOnly = true)
    public List<PersonResponse> getAllPeople() {

        return personRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }


    @Transactional(readOnly = true)
    public List<PersonResponse> searchPeople(String name) {

        if (name == null || name.isBlank()) {
            return getAllPeople();
        }

        return personRepository.findByNameContainingIgnoreCase(name.trim())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }


    public PersonResponse updatePerson(Long id, UpdatePersonRequest request) {

        Person person = findPersonById(id);

        person.setName(request.name().trim());
        person.setBio(request.bio());
        person.setProfileImageUrl(request.profileImageUrl());

        person.setRoles(request.roles() == null
                ? new HashSet<>()
                : new HashSet<>(request.roles()));

        Person updatedPerson = personRepository.save(person);

        return mapToResponse(updatedPerson);
    }


    public void deletePerson(Long id) {

        Person person = findPersonById(id);

        personRepository.delete(person);
    }

    private Person findPersonById(Long id) {

        return personRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Person not found with ID: " + id
                        ));
    }

    private PersonResponse mapToResponse(Person person) {

        return new PersonResponse(
                person.getId(),
                person.getName(),
                person.getBio(),
                person.getProfileImageUrl(),
                person.getRoles(),
                person.getCreatedAt(),
                person.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<ArtistAlbumResponse> getAlbumsByPersonId(Long personId) {

        findPersonById(personId);

        List<Long> songIds = songCreditRepository.findByPersonId(personId)
                .stream()
                .map(credit -> credit.getSong().getId())
                .distinct()
                .toList();

        if (songIds.isEmpty()) {
            return List.of();
        }

        return albumTrackRepository.findBySong_IdIn(songIds)
                .stream()
                .map(AlbumTrack::getAlbum)
                .filter(album -> album != null)
                .collect(Collectors.toMap(
                        album -> album.getId(),
                        album -> album,
                        (first, second) -> first
                ))
                .values()
                .stream()
                .map(album -> new ArtistAlbumResponse(
                        album.getId(),
                        album.getTitle(),
                        album.getCoverImageUrl(),
                        album.getReleaseDate(),
                        album.getLanguage() == null ? null : album.getLanguage().name(),
                        album.getGenre() == null ? null : album.getGenre().name()
                ))
                .toList();
    }
}
