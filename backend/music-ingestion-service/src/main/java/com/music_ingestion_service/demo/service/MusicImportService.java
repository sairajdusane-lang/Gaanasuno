package com.music_ingestion_service.demo.service;
import com.music_ingestion_service.demo.dto.response.ImportHistoryResponse;
import com.music_ingestion_service.demo.dto.response.ImportResponse;
import com.music_ingestion_service.demo.enums.ImportStatus;
import com.music_ingestion_service.demo.model.MusicImport;
import com.music_ingestion_service.demo.repository.MusicImportRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class MusicImportService {
    private static final int MAX_MESSAGE_LENGTH = 2000;

    private final MusicImportRepository musicImportRepository;

    public MusicImportService(MusicImportRepository musicImportRepository) {
        this.musicImportRepository = musicImportRepository;
    }


    @Transactional
    public ImportResponse createImport(String releaseId) {

        MusicImport existing = musicImportRepository
                .findByMusicBrainzReleaseId(releaseId)
                .orElse(null);

        if (existing != null) {

            String message = switch (existing.getStatus()) {
                case SUCCESS -> "This album has already been imported.";
                case IN_PROGRESS -> "This album is currently being imported.";
                case PENDING -> "An import request for this album is already pending.";
                case FAILED -> "A previous import attempt failed. Retrying is not supported yet.";
                case PARTIALLY_IMPORTED -> "This album was partially imported. Retrying is not supported yet.";
            };

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    message
            );
        }

        MusicImport musicImport = new MusicImport(releaseId);
        musicImport.setMessage("Import request created.");

        try {

            MusicImport savedImport =
                    musicImportRepository.saveAndFlush(musicImport);

            return new ImportResponse(
                    savedImport.getId(),
                    savedImport.getMusicBrainzReleaseId(),
                    savedImport.getStatus(),
                    savedImport.getCatalogAlbumId(),
                    savedImport.getMessage(),
                    savedImport.getCreatedAt()
            );

        } catch (DataIntegrityViolationException exception) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An import request for this album already exists."
            );
        }
    }


    public List<ImportHistoryResponse> getImportHistory() {

        return musicImportRepository
                .findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream()
                .map(importRecord -> new ImportHistoryResponse(
                        importRecord.getId(),
                        importRecord.getMusicBrainzReleaseId(),
                        importRecord.getStatus(),
                        importRecord.getCatalogAlbumId(),
                        importRecord.getMessage(),
                        importRecord.getCreatedAt(),
                        importRecord.getUpdatedAt()
                ))
                .toList();
    }

    @Transactional
    public void markInProgress(Long importId) {

        MusicImport musicImport = getImportRecord(importId);

        musicImport.setStatus(ImportStatus.IN_PROGRESS);
        musicImport.setMessage("Album import is in progress.");

        musicImportRepository.save(musicImport);
    }

    @Transactional
    public void markSuccess(
            Long importId,
            Long catalogAlbumId,
            String message) {

        MusicImport musicImport = getImportRecord(importId);

        musicImport.setStatus(ImportStatus.SUCCESS);
        musicImport.setCatalogAlbumId(catalogAlbumId);
        musicImport.setMessage(safeMessage(message));

        musicImportRepository.save(musicImport);
    }

    @Transactional
    public void markPartiallyImported(
            Long importId,
            Long catalogAlbumId,
            String message) {

        MusicImport musicImport = getImportRecord(importId);

        musicImport.setStatus(ImportStatus.PARTIALLY_IMPORTED);
        musicImport.setCatalogAlbumId(catalogAlbumId);
        musicImport.setMessage(safeMessage(message));

        musicImportRepository.save(musicImport);
    }

    @Transactional
    public void markFailed(Long importId, String message) {

        MusicImport musicImport = getImportRecord(importId);

        musicImport.setStatus(ImportStatus.FAILED);
        musicImport.setMessage(safeMessage(message));

        musicImportRepository.save(musicImport);
    }

    private MusicImport getImportRecord(Long importId) {

        return musicImportRepository.findById(importId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Import record not found: " + importId
                ));
    }

    public ImportResponse getImportResponse(Long importId) {

        MusicImport musicImport = musicImportRepository.findById(importId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Import record not found: " + importId
                ));

        return new ImportResponse(
                musicImport.getId(),
                musicImport.getMusicBrainzReleaseId(),
                musicImport.getStatus(),
                musicImport.getCatalogAlbumId(),
                musicImport.getMessage(),
                musicImport.getCreatedAt()
        );
    }

    private String safeMessage(String message) {
        if (message == null || message.isBlank()) {
            return "Import failed.";
        }

        if (message.length() <= MAX_MESSAGE_LENGTH) {
            return message;
        }

        return message.substring(0, MAX_MESSAGE_LENGTH - 3) + "...";
    }
}