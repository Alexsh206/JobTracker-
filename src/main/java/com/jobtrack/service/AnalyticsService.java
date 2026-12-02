
package com.jobtrack.service;

import com.jobtrack.dto.analytics.AnalyticsResponse;
import com.jobtrack.entity.JobApplication;
import com.jobtrack.entity.StatusHistory;
import com.jobtrack.enums.ApplicationStatus;
import com.jobtrack.repository.JobApplicationRepository;
import com.jobtrack.repository.StatusHistoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    private final JobApplicationRepository applicationRepository;
    private final StatusHistoryRepository historyRepository;

    private static final List<ApplicationStatus> STAGES = List.of(
            ApplicationStatus.APPLIED,
            ApplicationStatus.HR_INTERVIEW,
            ApplicationStatus.TECHNICAL_INTERVIEW,
            ApplicationStatus.TEST_TASK,
            ApplicationStatus.FINAL_INTERVIEW,
            ApplicationStatus.OFFER,
            ApplicationStatus.HIRED
    );

    private static final Set<ApplicationStatus> ACTIVE = Set.of(
            ApplicationStatus.APPLIED,
            ApplicationStatus.HR_INTERVIEW,
            ApplicationStatus.TECHNICAL_INTERVIEW,
            ApplicationStatus.TEST_TASK,
            ApplicationStatus.FINAL_INTERVIEW,
            ApplicationStatus.OFFER
    );

    private static final Set<ApplicationStatus> INTERVIEWS = Set.of(
            ApplicationStatus.HR_INTERVIEW,
            ApplicationStatus.TECHNICAL_INTERVIEW,
            ApplicationStatus.FINAL_INTERVIEW
    );

    public AnalyticsService(
            JobApplicationRepository applicationRepository,
            StatusHistoryRepository historyRepository
    ) {
        this.applicationRepository = applicationRepository;
        this.historyRepository = historyRepository;
    }

    @Transactional(readOnly = true)
    public AnalyticsResponse getOverview(Long userId) {
        List<JobApplication> applications =
                applicationRepository.findAllByUserIdOrderByCreatedAtDesc(userId);

        List<StatusHistory> history =
                historyRepository.findByApplication_User_IdOrderByChangedAtAscIdAsc(userId);

        long active = applications.stream()
                .filter(a -> ACTIVE.contains(a.getStatus())).count();

        long interviews = applications.stream()
                .filter(a -> INTERVIEWS.contains(a.getStatus())).count();

        long offers = applications.stream()
                .filter(a -> a.getStatus() == ApplicationStatus.OFFER ||
                        a.getStatus() == ApplicationStatus.HIRED).count();

        Map<Long, Map<ApplicationStatus, LocalDateTime>> timeline = new HashMap<>();

        for (StatusHistory item : history) {
            Long applicationId = item.getApplication().getId();

            Map<ApplicationStatus, LocalDateTime> dates = timeline.computeIfAbsent(
                    applicationId, id -> new EnumMap<>(ApplicationStatus.class)
            );

            dates.putIfAbsent(item.getNewStatus(), item.getChangedAt());
        }

        List<AnalyticsResponse.StageCount> funnel = STAGES.stream()
                .map(status -> new AnalyticsResponse.StageCount(
                        status,
                        timeline.values().stream()
                                .filter(dates -> dates.containsKey(status)).count()
                ))
                .toList();

        Map<String, Long> sourceCounts = applications.stream()
                .collect(Collectors.groupingBy(
                        a -> a.getSource() == null
                                ? "NOT_SPECIFIED"
                                : a.getSource().name(),
                        Collectors.counting()
                ));

        List<AnalyticsResponse.SourceCount> sources = sourceCounts.entrySet()
                .stream()
                .map(entry -> new AnalyticsResponse.SourceCount(
                        entry.getKey(), entry.getValue()
                ))
                .sorted(Comparator.comparingLong(
                        AnalyticsResponse.SourceCount::count
                ).reversed())
                .toList();

        OptionalDouble average = timeline.values().stream()
                .mapToDouble(this::daysToHr)
                .filter(days -> days >= 0)
                .average();

        Double averageDays = average.isPresent()
                ? Math.round(average.getAsDouble() * 10.0) / 10.0
                : null;

        return new AnalyticsResponse(
                applications.size(),
                active,
                interviews,
                offers,
                timeline.size(),
                averageDays,
                funnel,
                sources
        );
    }

    private double daysToHr(Map<ApplicationStatus, LocalDateTime> dates) {
        LocalDateTime applied = dates.get(ApplicationStatus.APPLIED);
        LocalDateTime hr = dates.get(ApplicationStatus.HR_INTERVIEW);

        if (applied == null || hr == null || hr.isBefore(applied)) return -1;

        return Duration.between(applied, hr).toSeconds() / 86400.0;
    }
}
