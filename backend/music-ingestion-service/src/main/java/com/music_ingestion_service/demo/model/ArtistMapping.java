package com.music_ingestion_service.demo.model;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "artist_mappings",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_artist_mapping_mbid",
                        columnNames = "music_brainz_artist_id"
                )
        }
)
public class ArtistMapping {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "music_brainz_artist_id", nullable = false)
    private String musicBrainzArtistId;

    @Column(name = "catalog_person_id", nullable = false)
    private Long catalogPersonId;

    private String artistName;

    private LocalDateTime createdAt;

    public ArtistMapping() {
    }

    public ArtistMapping(
            String musicBrainzArtistId,
            Long catalogPersonId,
            String artistName) {
        this.musicBrainzArtistId = musicBrainzArtistId;
        this.catalogPersonId = catalogPersonId;
        this.artistName = artistName;
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public String getMusicBrainzArtistId() {
        return musicBrainzArtistId;
    }

    public Long getCatalogPersonId() {
        return catalogPersonId;
    }

    public String getArtistName() {
        return artistName;
    }
}