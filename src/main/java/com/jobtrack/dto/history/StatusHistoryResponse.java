
package com.jobtrack.dto.history;

import com.jobtrack.enums.ApplicationStatus;

import java.time.LocalDateTime;

public record StatusHistoryResponse(
        Long id,
        ApplicationStatus oldStatus,
        ApplicationStatus newStatus,
        LocalDateTime changedAt
) {}
