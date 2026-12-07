package com.music_catalog_service.demo.dto.response;
import java.util.List;
import java.util.Set;

public record PersonMusicResponse(

        Long id,
        String name,
        String bio,
        String profileImageUrl,
        Set<String> roles,
        List<PersonSongCreditResponse> musicCredits

) {}

