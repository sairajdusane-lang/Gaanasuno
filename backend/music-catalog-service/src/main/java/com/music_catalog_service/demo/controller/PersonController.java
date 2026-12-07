package com.music_catalog_service.demo.controller;
import com.music_catalog_service.demo.dto.request.CreatePersonRequest;
import com.music_catalog_service.demo.dto.request.MusicBrainzPersonRequest;
import com.music_catalog_service.demo.dto.request.UpdatePersonRequest;
import com.music_catalog_service.demo.dto.response.ArtistAlbumResponse;
import com.music_catalog_service.demo.dto.response.PersonResponse;
import com.music_catalog_service.demo.service.PersonService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/catalog/people")
public class PersonController {

    private final PersonService personService;

    public PersonController(PersonService personService) {
        this.personService = personService;
    }

    // Create person
    @PostMapping
    public ResponseEntity<PersonResponse> createPerson(
            @Valid @RequestBody CreatePersonRequest request) {

        PersonResponse response = personService.createPerson(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Get person by ID
    @GetMapping("/{id}")
    public ResponseEntity<PersonResponse> getPersonById(
            @PathVariable Long id) {

        return ResponseEntity.ok(personService.getPersonById(id));
    }

    // Get all people
    @GetMapping
    public ResponseEntity<List<PersonResponse>> getAllPeople() {

        return ResponseEntity.ok(personService.getAllPeople());
    }

    // Search people by name
    @GetMapping("/search")
    public ResponseEntity<List<PersonResponse>> searchPeople(
            @RequestParam(required = false) String name) {

        return ResponseEntity.ok(personService.searchPeople(name));
    }

    // Update person
    @PutMapping("/{id}")
    public ResponseEntity<PersonResponse> updatePerson(
            @PathVariable Long id,
            @Valid @RequestBody UpdatePersonRequest request) {

        return ResponseEntity.ok(
                personService.updatePerson(id, request)
        );
    }

    // Delete person
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePerson(@PathVariable Long id) {

        personService.deletePerson(id);

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/albums")
    public ResponseEntity<List<ArtistAlbumResponse>> getPersonAlbums(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(personService.getAlbumsByPersonId(id));
    }

    @PostMapping("/musicbrainz")
    public ResponseEntity<PersonResponse> createOrGetMusicBrainzPerson(
            @RequestBody MusicBrainzPersonRequest request
    ) {
        PersonResponse response =
                personService.createOrGetMusicBrainzPerson(request);

        return ResponseEntity.ok(response);
    }
}

