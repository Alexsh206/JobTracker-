package com.jobtrack.dto.auth;

public record AuthResponse(
        String accessToken,
        UserInfo user
) {
    public record UserInfo(
            Long id,
            String fullName,
            String email
    ) {}
}
