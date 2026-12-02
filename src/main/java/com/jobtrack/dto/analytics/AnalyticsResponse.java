
package com.jobtrack.dto.analytics;

import com.jobtrack.enums.ApplicationStatus;
import java.util.List;

public record AnalyticsResponse(
        long totalApplications,
        long activeApplications,
        long currentInterviews,
        long offersAndHired,
        long trackedApplications,
        Double averageDaysToHr,
        List<StageCount> funnel,
        List<SourceCount> sources
) {
    public record StageCount(ApplicationStatus status, long count) {}
    public record SourceCount(String source, long count) {}
}
