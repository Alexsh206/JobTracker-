package com.jobtrack.service;

import com.jobtrack.dto.application.JobApplicationRequest;
import com.jobtrack.dto.application.JobApplicationResponse;
import com.jobtrack.entity.Company;
import com.jobtrack.entity.JobApplication;
import com.jobtrack.exception.ResourceNotFoundException;
import com.jobtrack.mapper.JobApplicationMapper;
import com.jobtrack.repository.JobApplicationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class JobApplicationService {

    private final JobApplicationRepository jobApplicationRepository;
    private final CompanyService companyService;
    private final JobApplicationMapper jobApplicationMapper;

    public JobApplicationService(
            JobApplicationRepository jobApplicationRepository,
            CompanyService companyService,
            JobApplicationMapper jobApplicationMapper
    ) {
        this.jobApplicationRepository = jobApplicationRepository;
        this.companyService = companyService;
        this.jobApplicationMapper = jobApplicationMapper;
    }

    public JobApplicationResponse create(JobApplicationRequest request) {

        validateSalary(request);

        Company company =
                companyService.findEntityById(request.getCompanyId());

        JobApplication application =
                jobApplicationMapper.toEntity(request, company);

        JobApplication savedApplication =
                jobApplicationRepository.save(application);

        return jobApplicationMapper.toResponse(savedApplication);
    }

    @Transactional(readOnly = true)
    public List<JobApplicationResponse> getAll() {

        return jobApplicationRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(jobApplicationMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public JobApplicationResponse getById(Long id) {

        JobApplication application = findEntityById(id);

        return jobApplicationMapper.toResponse(application);
    }

    @Transactional(readOnly = true)
    public List<JobApplicationResponse> getByCompany(Long companyId) {

        // Перевіряємо, чи компанія взагалі існує
        companyService.findEntityById(companyId);

        return jobApplicationRepository
                .findByCompanyId(companyId)
                .stream()
                .map(jobApplicationMapper::toResponse)
                .toList();
    }

    public JobApplicationResponse update(
            Long id,
            JobApplicationRequest request
    ) {

        validateSalary(request);

        JobApplication application = findEntityById(id);

        Company company =
                companyService.findEntityById(request.getCompanyId());

        jobApplicationMapper.updateEntity(
                application,
                request,
                company
        );

        JobApplication updatedApplication =
                jobApplicationRepository.save(application);

        return jobApplicationMapper.toResponse(updatedApplication);
    }

    public void delete(Long id) {

        JobApplication application = findEntityById(id);

        jobApplicationRepository.delete(application);
    }

    @Transactional(readOnly = true)
    public JobApplication findEntityById(Long id) {

        return jobApplicationRepository
                .findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Job application with id "
                                        + id
                                        + " not found"
                        )
                );
    }

    private void validateSalary(JobApplicationRequest request) {

        if (
                request.getSalaryMin() != null
                        && request.getSalaryMax() != null
                        && request.getSalaryMin()
                        .compareTo(request.getSalaryMax()) > 0
        ) {
            throw new IllegalArgumentException(
                    "Minimum salary cannot be greater than maximum salary"
            );
        }
    }
}