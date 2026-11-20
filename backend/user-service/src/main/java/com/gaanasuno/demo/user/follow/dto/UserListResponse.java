package com.gaanasuno.demo.user.follow.dto;
import java.util.List;

public record UserListResponse(
        List<UserSummaryResponse> users,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean hasNext
) {}
