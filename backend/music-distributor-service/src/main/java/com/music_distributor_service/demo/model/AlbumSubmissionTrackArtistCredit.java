package com.music_distributor_service.demo.model;

import com.music_distributor_service.demo.enums.TrackArtistCreditRole;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "album_submission_track_artist_credits")
public class AlbumSubmissionTrackArtistCredit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "track_id", nullable = false)
    private AlbumSubmissionTrack track;

    @Column(nullable = false, length = 150)
    private String artistName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private TrackArtistCreditRole role;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    @Column(name = "catalog_person_id")
    private Long catalogPersonId;

    public Long getId() {
        return id;
    }

    public AlbumSubmissionTrack getTrack() {
        return track;
    }

    public void setTrack(AlbumSubmissionTrack track) {
        this.track = track;
    }

    public String getArtistName() {
        return artistName;
    }

    public void setArtistName(String artistName) {
        this.artistName = artistName;
    }

    public TrackArtistCreditRole getRole() {
        return role;
    }

    public void setRole(TrackArtistCreditRole role) {
        this.role = role;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public Long getCatalogPersonId() {
        return catalogPersonId;
    }

    public void setCatalogPersonId(Long catalogPersonId) {
        this.catalogPersonId = catalogPersonId;
    }
}
