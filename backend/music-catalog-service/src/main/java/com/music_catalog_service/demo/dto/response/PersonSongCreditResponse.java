package com.music_catalog_service.demo.dto.response;

public record PersonSongCreditResponse(

        Long songId,
        String songTitle,
        String role

) {}
