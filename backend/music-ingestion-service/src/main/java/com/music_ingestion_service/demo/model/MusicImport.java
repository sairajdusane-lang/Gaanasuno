package com.music_ingestion_service.demo.model;

import com.music_ingestion_service.demo.enums.ImportStatus;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "music_imports",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_music_import_release",
                        columnNames = "music_brainz_release_id"
                )
        }
)
public class MusicImport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "music_brainz_release_id", nullable = false, unique = true)
    private String musicBrainzReleaseId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ImportStatus status;

    private Long catalogAlbumId;

    @Column(length = 2000)
    private String message;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public MusicImport() {
    }

    public MusicImport(String musicBrainzReleaseId) {
        this.musicBrainzReleaseId = musicBrainzReleaseId;
        this.status = ImportStatus.PENDING;
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();

        if (status == null) {
            status = ImportStatus.PENDING;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public String getMusicBrainzReleaseId() {
        return musicBrainzReleaseId;
    }

    public void setMusicBrainzReleaseId(String musicBrainzReleaseId) {
        this.musicBrainzReleaseId = musicBrainzReleaseId;
    }

    public ImportStatus getStatus() {
        return status;
    }

    public void setStatus(ImportStatus status) {
        this.status = status;
    }

    public Long getCatalogAlbumId() {
        return catalogAlbumId;
    }

    public void setCatalogAlbumId(Long catalogAlbumId) {
        this.catalogAlbumId = catalogAlbumId;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
