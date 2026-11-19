
package com.gaanasuno.demo.user.preference.model;

import com.gaanasuno.demo.enums.MusicGenre;
import com.gaanasuno.demo.enums.MusicLanguage;
import com.gaanasuno.demo.user.model.User;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.List;

@Entity
@Table(name = "user_preferences")
public class UserPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "preferred_languages", nullable = false, columnDefinition = "jsonb")
    private List<MusicLanguage> preferredLanguages;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "favourite_genres", nullable = false, columnDefinition = "jsonb")
    private List<MusicGenre> favouriteGenres;

    protected UserPreference() {
        // Required by JPA
    }

    public UserPreference(
            List<MusicLanguage> preferredLanguages,
            List<MusicGenre> favouriteGenres
    ) {
        this.preferredLanguages = preferredLanguages;
        this.favouriteGenres = favouriteGenres;
    }

    public Long getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public List<MusicLanguage> getPreferredLanguages() {
        return preferredLanguages;
    }

    public List<MusicGenre> getFavouriteGenres() {
        return favouriteGenres;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public void updatePreferredLanguages(List<MusicLanguage> preferredLanguages) {
        this.preferredLanguages = preferredLanguages;
    }

    public void updateFavouriteGenres(List<MusicGenre> favouriteGenres) {
        this.favouriteGenres = favouriteGenres;
    }
}
