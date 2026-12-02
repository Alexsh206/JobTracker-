
package com.jobtrack.dto.history;

import com.jobtrack.enums.ApplicationStatus;
import jakarta.validation.constraints.NotNull;

public record ChangeStatusRequest(
        @NotNull ApplicationStatus status
) {}
