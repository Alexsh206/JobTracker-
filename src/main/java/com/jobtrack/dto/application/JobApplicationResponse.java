package com.jobtrack.dto.application;

import com.jobtrack.dto.company.CompanyResponse;
import com.jobtrack.enums.ApplicationStatus;
import com.jobtrack.enums.JobSource;
import com.jobtrack.enums.Priority;
import com.jobtrack.enums.WorkFormat;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Builder
public class JobApplicationResponse {

    private Long id;

    private String jobTitle;

    private CompanyResponse company;

    private String vacancyUrl;

    private JobSource source;

    private BigDecimal salaryMin;

    private BigDecimal salaryMax;

    private String currency;

    private WorkFormat workFormat;

    private String city;

    private String description;

    private String notes;

    private ApplicationStatus status;

    private Priority priority;

    private LocalDate appliedAt;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}