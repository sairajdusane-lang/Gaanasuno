package com.music_catalog_service.demo.service;
import com.music_catalog_service.demo.dto.request.CreateAlbumRequest;
import com.music_catalog_service.demo.dto.response.AlbumResponse;
import com.music_catalog_service.demo.enums.AlbumStatus;
import com.music_catalog_service.demo.exception.ResourceNotFoundException;
import com.music_catalog_service.demo.model.Album;
import com.music_catalog_service.demo.repository.AlbumRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class AlbumService {

    private final AlbumRepository albumRepository;

    public AlbumService(AlbumRepository albumRepository) {
        this.albumRepository = albumRepository;
    }

    public AlbumResponse createAlbum(CreateAlbumRequest request) {

        Album album = new Album(
                request.title().trim(),
                request.description(),
                request.coverImageUrl(),
                request.releaseDate(),
                request.language(),
                request.genre()
        );

        Album savedAlbum = albumRepository.save(album);

        return mapToResponse(savedAlbum);
    }

    public AlbumResponse createPublishedAlbum(CreateAlbumRequest request) {

        Album album = new Album(
                request.title().trim(),
                request.description(),
                request.coverImageUrl(),
                request.releaseDate(),
                request.language(),
                request.genre()
        );

        album.setStatus(AlbumStatus.PUBLISHED);

        Album savedAlbum = albumRepository.save(album);

        return mapToResponse(savedAlbum);
    }

    @Transactional(readOnly = true)
    public AlbumResponse getAlbumById(Long id) {

        Album album = findAlbumById(id);

        return mapToResponse(album);
    }

    @Transactional(readOnly = true)
    public List<AlbumResponse> getAllAlbums() {

        return albumRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AlbumResponse> searchAlbums(String title) {

        if (title == null || title.isBlank()) {
            return getAllAlbums();
        }

        return albumRepository
                .findByTitleContainingIgnoreCase(title.trim())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public AlbumResponse updateAlbum(Long id, CreateAlbumRequest request) {

        Album album = findAlbumById(id);

        album.setTitle(request.title().trim());
        album.setDescription(request.description());
        album.setCoverImageUrl(request.coverImageUrl());
        album.setReleaseDate(request.releaseDate());
        album.setLanguage(request.language());
        album.setGenre(request.genre());


        Album updatedAlbum = albumRepository.save(album);

        return mapToResponse(updatedAlbum);
    }

    public void deleteAlbum(Long id) {

        Album album = findAlbumById(id);

        albumRepository.delete(album);
    }

    private Album findAlbumById(Long id) {

        return albumRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Album not found with ID: " + id
                        ));
    }

    private AlbumResponse mapToResponse(Album album) {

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
}

