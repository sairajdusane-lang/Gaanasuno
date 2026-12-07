package com.music_catalog_service.demo.dto.request;

public record MusicBrainzPersonRequest(
        String musicBrainzId,
        String name
) {}
