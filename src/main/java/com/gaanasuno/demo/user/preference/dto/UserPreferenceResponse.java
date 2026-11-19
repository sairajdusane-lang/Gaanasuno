
package com.gaanasuno.demo.user.preference.dto;

import com.gaanasuno.demo.enums.MusicGenre;
import com.gaanasuno.demo.enums.MusicLanguage;

import java.util.List;

public record UserPreferenceResponse(
        List<MusicLanguage> preferredLanguages,
        List<MusicGenre> favouriteGenres
) {}
