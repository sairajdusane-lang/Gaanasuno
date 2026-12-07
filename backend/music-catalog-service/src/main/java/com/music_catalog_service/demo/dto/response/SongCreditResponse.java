
package com.music_catalog_service.demo.dto.response;

import com.music_catalog_service.demo.enums.SongCreditRole;

public record SongCreditResponse(
        Long id,
        Long personId,
        String personName,
        SongCreditRole role
) {}
