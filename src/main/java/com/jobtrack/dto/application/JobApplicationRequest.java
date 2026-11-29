package com.jobtrack.dto.application;

import com.jobtrack.enums.ApplicationStatus;
import com.jobtrack.enums.JobSource;
import com.jobtrack.enums.Priority;
import com.jobtrack.enums.WorkFormat;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class JobApplicationRequest {

    @NotBlank(message = "Job title is required")
    @Size(max = 255)
    private String jobTitle;

    @NotNull(message = "Company is required")
    private Long companyId;

    @Size(max = 1500)
    private String vacancyUrl;

    private JobSource source;

    @PositiveOrZero
    private BigDecimal salaryMin;

    @PositiveOrZero
    private BigDecimal salaryMax;

    @Size(max = 20)
    private String currency;

    private WorkFormat workFormat;

    @Size(max = 255)
    private String city;

    @Size(max = 10000)
    private String description;

    @Size(max = 5000)
    private String notes;

    private ApplicationStatus status;

    private Priority priority;

    private LocalDate appliedAt;
}