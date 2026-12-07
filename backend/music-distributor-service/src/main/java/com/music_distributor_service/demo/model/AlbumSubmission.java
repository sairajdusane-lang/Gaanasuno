package com.music_distributor_service.demo.model;
import com.music_distributor_service.demo.enums.AlbumSubmissionStatus;
import com.music_distributor_service.demo.enums.MusicGenre;
import com.music_distributor_service.demo.enums.MusicLanguage;
import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "album_submissions")
public class AlbumSubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "distributor_id", nullable = false)
    private Distributor distributor;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String coverImageUrl;

    private LocalDate releaseDate;

    @Enumerated(EnumType.STRING)
    private MusicLanguage language;

    @Enumerated(EnumType.STRING)
    private MusicGenre genre;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AlbumSubmissionStatus status;

    @Column(length = 1000)
    private String rejectionReason;

    private Long reviewedByUserId;

    private LocalDateTime reviewedAt;

    @OneToMany(
            mappedBy = "albumSubmission",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<AlbumSubmissionTrack> tracks = new ArrayList<>();

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    @Column(name = "catalog_album_id", unique = true)
    private Long catalogAlbumId;

    private LocalDateTime publishedAt;

    public Long getId() {
        return id;
    }

    public Distributor getDistributor() {
        return distributor;
    }

    public void setDistributor(Distributor distributor) {
        this.distributor = distributor;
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

    public AlbumSubmissionStatus getStatus() {
        return status;
    }

    public void setStatus(AlbumSubmissionStatus status) {
        this.status = status;
    }

    public String getRejectionReason() {
        return rejectionReason;
    }

    public void setRejectionReason(String rejectionReason) {
        this.rejectionReason = rejectionReason;
    }

    public Long getReviewedByUserId() {
        return reviewedByUserId;
    }

    public void setReviewedByUserId(Long reviewedByUserId) {
        this.reviewedByUserId = reviewedByUserId;
    }

    public LocalDateTime getReviewedAt() {
        return reviewedAt;
    }

    public void setReviewedAt(LocalDateTime reviewedAt) {
        this.reviewedAt = reviewedAt;
    }

    public List<AlbumSubmissionTrack> getTracks() {
        return tracks;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public Long getCatalogAlbumId() {
        return catalogAlbumId;
    }

    public void setCatalogAlbumId(Long catalogAlbumId) {
        this.catalogAlbumId = catalogAlbumId;
    }

    public LocalDateTime getPublishedAt() {
        return publishedAt;
    }

    public void setPublishedAt(LocalDateTime publishedAt) {
        this.publishedAt = publishedAt;
    }
}
