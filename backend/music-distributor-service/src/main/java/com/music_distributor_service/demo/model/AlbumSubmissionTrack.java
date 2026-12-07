package com.music_distributor_service.demo.model;
import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
        name = "album_submission_tracks",
        uniqueConstraints = {
                @UniqueConstraint(
                        columnNames = {"album_submission_id", "track_number"}
                )
        }
)
public class AlbumSubmissionTrack {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "album_submission_id", nullable = false)
    private AlbumSubmission albumSubmission;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(name = "track_number", nullable = false)
    private Integer trackNumber;

    private Long durationSeconds;

    @Column(length = 20)
    private String isrc;

    @Column(name = "cover_image_url", length = 1000)
    private String coverImageUrl;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    @Column(name = "catalog_song_id", unique = true)
    private Long catalogSongId;

    @Column(name = "catalog_album_track_id", unique = true)
    private Long catalogAlbumTrackId;

    @OneToMany(
            mappedBy = "track",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<AlbumSubmissionTrackArtistCredit> artistCredits = new ArrayList<>();

    public Long getId() {
        return id;
    }

    public AlbumSubmission getAlbumSubmission() {
        return albumSubmission;
    }

    public void setAlbumSubmission(AlbumSubmission albumSubmission) {
        this.albumSubmission = albumSubmission;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public Integer getTrackNumber() {
        return trackNumber;
    }

    public void setTrackNumber(Integer trackNumber) {
        this.trackNumber = trackNumber;
    }

    public Long getDurationSeconds() {
        return durationSeconds;
    }

    public void setDurationSeconds(Long durationSeconds) {
        this.durationSeconds = durationSeconds;
    }

    public String getIsrc() {
        return isrc;
    }

    public void setIsrc(String isrc) {
        this.isrc = isrc;
    }

    public String getCoverImageUrl() {
        return coverImageUrl;
    }

    public void setCoverImageUrl(String coverImageUrl) {
        this.coverImageUrl = coverImageUrl;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public List<AlbumSubmissionTrackArtistCredit> getArtistCredits() {
        return artistCredits;
    }

    public void setArtistCredits(List<AlbumSubmissionTrackArtistCredit> artistCredits) {
        this.artistCredits = artistCredits;
    }

    public Long getCatalogSongId() {
        return catalogSongId;
    }

    public void setCatalogSongId(Long catalogSongId) {
        this.catalogSongId = catalogSongId;
    }

    public Long getCatalogAlbumTrackId() {
        return catalogAlbumTrackId;
    }

    public void setCatalogAlbumTrackId(Long catalogAlbumTrackId) {
        this.catalogAlbumTrackId = catalogAlbumTrackId;
    }
}
