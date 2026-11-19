
package com.gaanasuno.demo.user.preference.dto;

import com.gaanasuno.demo.enums.MusicGenre;
import com.gaanasuno.demo.enums.MusicLanguage;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public record UpdateUserPreferenceRequest(

        @NotNull(message = "Preferred languages are required")
        @Size(max = 10, message = "You can select at most 10 languages")
        List<@NotNull MusicLanguage> preferredLanguages,

        @NotNull(message = "Favourite genres are required")
        @Size(max = 10, message = "You can select at most 10 genres")
        List<@NotNull MusicGenre> favouriteGenres

) {}
