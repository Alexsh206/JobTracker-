package com.jobtrack.mapper;

import com.jobtrack.dto.application.JobApplicationRequest;
import com.jobtrack.dto.application.JobApplicationResponse;
import com.jobtrack.entity.Company;
import com.jobtrack.entity.JobApplication;
import org.springframework.stereotype.Component;

@Component
public class JobApplicationMapper {

    private final CompanyMapper companyMapper;

    public JobApplicationMapper(CompanyMapper companyMapper) {
        this.companyMapper = companyMapper;
    }

    public JobApplication toEntity(
            JobApplicationRequest request,
            Company company
    ) {

        return JobApplication.builder()
                .jobTitle(request.getJobTitle())
                .company(company)
                .vacancyUrl(request.getVacancyUrl())
                .source(request.getSource())
                .salaryMin(request.getSalaryMin())
                .salaryMax(request.getSalaryMax())
                .currency(request.getCurrency())
                .workFormat(request.getWorkFormat())
                .city(request.getCity())
                .description(request.getDescription())
                .notes(request.getNotes())
                .status(request.getStatus())
                .priority(request.getPriority())
                .appliedAt(request.getAppliedAt())
                .build();
    }

    public JobApplicationResponse toResponse(JobApplication application) {

        return JobApplicationResponse.builder()
                .id(application.getId())
                .jobTitle(application.getJobTitle())
                .company(
                        companyMapper.toResponse(
                                application.getCompany()
                        )
                )
                .vacancyUrl(application.getVacancyUrl())
                .source(application.getSource())
                .salaryMin(application.getSalaryMin())
                .salaryMax(application.getSalaryMax())
                .currency(application.getCurrency())
                .workFormat(application.getWorkFormat())
                .city(application.getCity())
                .description(application.getDescription())
                .notes(application.getNotes())
                .status(application.getStatus())
                .priority(application.getPriority())
                .appliedAt(application.getAppliedAt())
                .createdAt(application.getCreatedAt())
                .updatedAt(application.getUpdatedAt())
                .build();
    }

    public void updateEntity(
            JobApplication application,
            JobApplicationRequest request,
            Company company
    ) {

        application.setJobTitle(request.getJobTitle());
        application.setCompany(company);
        application.setVacancyUrl(request.getVacancyUrl());
        application.setSource(request.getSource());
        application.setSalaryMin(request.getSalaryMin());
        application.setSalaryMax(request.getSalaryMax());
        application.setCurrency(request.getCurrency());
        application.setWorkFormat(request.getWorkFormat());
        application.setCity(request.getCity());
        application.setDescription(request.getDescription());
        application.setNotes(request.getNotes());

        if (request.getStatus() != null) {
            application.setStatus(request.getStatus());
        }

        application.setPriority(request.getPriority());
        application.setAppliedAt(request.getAppliedAt());
    }
}