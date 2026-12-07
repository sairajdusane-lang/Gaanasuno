package com.music_catalog_service.demo.model;

import com.music_catalog_service.demo.enums.SongCreditRole;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "song_credits",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_song_person_role",
                        columnNames = {"song_id", "person_id", "role"}
                )
        }
)
public class SongCredit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "song_id", nullable = false)
    private Song song;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "person_id", nullable = false)
    private Person person;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SongCreditRole role;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public SongCredit() {
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Song getSong() { return song; }
    public void setSong(Song song) { this.song = song; }

    public Person getPerson() { return person; }
    public void setPerson(Person person) { this.person = person; }

    public SongCreditRole getRole() { return role; }
    public void setRole(SongCreditRole role) { this.role = role; }

    public LocalDateTime getCreatedAt() { return createdAt; }
}

