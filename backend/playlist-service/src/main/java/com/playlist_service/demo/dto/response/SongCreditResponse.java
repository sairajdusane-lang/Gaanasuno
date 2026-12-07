
package com.playlist_service.demo.dto.response;

public record SongCreditResponse(
        Long id,
        Long personId,
        String personName,
        String role
) {}
