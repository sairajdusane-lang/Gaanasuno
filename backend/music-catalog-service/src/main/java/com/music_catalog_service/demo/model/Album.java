package com.music_catalog_service.demo.model;
import com.music_catalog_service.demo.enums.AlbumStatus;
import com.music_catalog_service.demo.enums.MusicGenre;
import com.music_catalog_service.demo.enums.MusicLanguage;
import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "albums")
public class Album {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "cover_image_url")
    private String coverImageUrl;

    private LocalDate releaseDate;

    @Enumerated(EnumType.STRING)
    private MusicLanguage language;

    @Enumerated(EnumType.STRING)
    private MusicGenre genre;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AlbumStatus status;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public Album() {
    }

    @OneToMany(mappedBy = "album")
    private List<AlbumTrack> tracks = new ArrayList<>();

    public List<AlbumTrack> getTracks() {
        return tracks;
    }
    public Album(String title, String description, String coverImageUrl,
                 LocalDate releaseDate, MusicLanguage language,
                 MusicGenre genre) {
        this.title = title;
        this.description = description;
        this.coverImageUrl = coverImageUrl;
        this.releaseDate = releaseDate;
        this.language = language;
        this.genre = genre;
        this.status = AlbumStatus.DRAFT;
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();

        if (status == null) {
            status = AlbumStatus.DRAFT;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // Getters and setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCoverImageUrl() {
        return coverImageUrl;
    }

    public void setCoverImageUrl(String coverImageUrl) {
        this.coverImageUrl = coverImageUrl;
    }

    public LocalDate getReleaseDate() {
        return releaseDate;
    }

    public void setReleaseDate(LocalDate releaseDate) {
        this.releaseDate = releaseDate;
    }

    public MusicLanguage getLanguage() {
        return language;
    }

    public void setLanguage(MusicLanguage language) {
        this.language = language;
    }

    public MusicGenre getGenre() {
        return genre;
    }

    public void setGenre(MusicGenre genre) {
        this.genre = genre;
    }

    public AlbumStatus getStatus() {
        return status;
    }

    public void setStatus(AlbumStatus status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
