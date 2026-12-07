package com.music_distributor_service.demo.dto.response;
import com.music_distributor_service.demo.enums.AlbumSubmissionStatus;
import com.music_distributor_service.demo.enums.MusicGenre;
import com.music_distributor_service.demo.enums.MusicLanguage;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record AlbumSubmissionDetailResponse(

        Long submissionId,
        Long distributorId,
        String distributorName,
        String distributorEmail,

        String title,
        String description,
        String coverImageUrl,
        LocalDate releaseDate,
        MusicLanguage language,
        MusicGenre genre,

        AlbumSubmissionStatus status,
        String rejectionReason,
        Long reviewedByUserId,
        LocalDateTime reviewedAt,

        List<AlbumSubmissionTrackDetailResponse> tracks,

        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        Long catalogAlbumId,
        LocalDateTime publishedAt

) {}