package com.music_catalog_service.demo.model;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "album_tracks",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_album_track_number",
                        columnNames = {"album_id", "track_number"}
                )
        }
)
public class AlbumTrack {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "album_id", nullable = false)
    private Album album;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "song_id", nullable = false)
    private Song song;

    @Column(name = "track_number", nullable = false)
    private Integer trackNumber;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public AlbumTrack() {
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Album getAlbum() { return album; }
    public void setAlbum(Album album) { this.album = album; }

    public Song getSong() { return song; }
    public void setSong(Song song) { this.song = song; }

    public Integer getTrackNumber() { return trackNumber; }
    public void setTrackNumber(Integer trackNumber) { this.trackNumber = trackNumber; }

    public LocalDateTime getCreatedAt() { return createdAt; }
}

