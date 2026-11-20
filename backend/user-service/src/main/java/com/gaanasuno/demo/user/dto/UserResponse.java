
package com.gaanasuno.demo.user.dto;

public record UserResponse(
        Long id,
        String phoneNumber,
        String name,
        String username,
        String role
) {}
