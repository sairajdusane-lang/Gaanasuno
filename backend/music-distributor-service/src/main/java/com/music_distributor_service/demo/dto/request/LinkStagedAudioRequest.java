package com.music_distributor_service.demo.dto.request;


public record LinkStagedAudioRequest(
        Long submissionId,
        Long submissionTrackId,
        Long songId
) {}