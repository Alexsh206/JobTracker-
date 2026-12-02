
package com.jobtrack.service;

import com.jobtrack.dto.application.JobApplicationRequest;
import com.jobtrack.dto.application.JobApplicationResponse;
import com.jobtrack.dto.history.StatusHistoryResponse;
import com.jobtrack.entity.Company;
import com.jobtrack.entity.JobApplication;
import com.jobtrack.entity.StatusHistory;
import com.jobtrack.entity.User;
import com.jobtrack.enums.ApplicationStatus;
import com.jobtrack.exception.ResourceNotFoundException;
import com.jobtrack.mapper.JobApplicationMapper;
import com.jobtrack.repository.JobApplicationRepository;
import com.jobtrack.repository.StatusHistoryRepository;
import com.jobtrack.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class JobApplicationService {

    private final JobApplicationRepository applicationRepository;
    private final StatusHistoryRepository historyRepository;
    private final UserRepository userRepository;
    private final CompanyService companyService;
    private final JobApplicationMapper mapper;

    public JobApplicationService(
            JobApplicationRepository applicationRepository,
            StatusHistoryRepository historyRepository,
            UserRepository userRepository,
            CompanyService companyService,
            JobApplicationMapper mapper
    ) {
        this.applicationRepository = applicationRepository;
        this.historyRepository = historyRepository;
        this.userRepository = userRepository;
        this.companyService = companyService;
        this.mapper = mapper;
    }

    public JobApplicationResponse create(JobApplicationRequest request, Long userId) {
        validateSalary(request);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Company company = companyService.findEntityById(request.getCompanyId());

        JobApplication application = mapper.toEntity(request, company);
        application.setUser(user);
        if (application.getStatus() == null) application.setStatus(ApplicationStatus.SAVED);

        JobApplication saved = applicationRepository.save(application);
        saveHistory(saved, null, saved.getStatus());

        return mapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<JobApplicationResponse> getAll(Long userId) {
        return applicationRepository.findAllByUserIdOrderByCreatedAtDesc(userId)
                .stream().map(mapper::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public JobApplicationResponse getById(Long id, Long userId) {
        return mapper.toResponse(findOwned(id, userId));
    }

    @Transactional(readOnly = true)
    public List<JobApplicationResponse> getByCompany(Long companyId, Long userId) {
        companyService.findEntityById(companyId);
        return applicationRepository.findByCompanyIdAndUserId(companyId, userId)
                .stream().map(mapper::toResponse).toList();
    }

    public JobApplicationResponse update(Long id, JobApplicationRequest request, Long userId) {
        validateSalary(request);

        JobApplication application = findOwned(id, userId);
        Company company = companyService.findEntityById(request.getCompanyId());
        ApplicationStatus oldStatus = application.getStatus();

        mapper.updateEntity(application, request, company);
        JobApplication updated = applicationRepository.save(application);

        if (oldStatus != updated.getStatus()) {
            saveHistory(updated, oldStatus, updated.getStatus());
        }

        return mapper.toResponse(updated);
    }

    public JobApplicationResponse changeStatus(Long id, ApplicationStatus status, Long userId) {
        if (status == null) throw new IllegalArgumentException("Status is required");

        JobApplication application = findOwned(id, userId);
        ApplicationStatus oldStatus = application.getStatus();

        if (oldStatus != status) {
            application.setStatus(status);
            saveHistory(application, oldStatus, status);
        }

        return mapper.toResponse(application);
    }

    @Transactional(readOnly = true)
    public List<StatusHistoryResponse> getHistory(Long id, Long userId) {
        findOwned(id, userId);

        return historyRepository.findByApplication_IdOrderByChangedAtAscIdAsc(id)
                .stream()
                .map(h -> new StatusHistoryResponse(
                        h.getId(), h.getOldStatus(), h.getNewStatus(), h.getChangedAt()
                ))
                .toList();
    }

    public void delete(Long id, Long userId) {
        JobApplication application = findOwned(id, userId);

        List<StatusHistory> history =
                historyRepository.findByApplication_IdOrderByChangedAtAscIdAsc(id);

        if (!history.isEmpty()) historyRepository.deleteAllInBatch(history);
        applicationRepository.delete(application);
    }

    private void saveHistory(JobApplication application, ApplicationStatus oldStatus,
                             ApplicationStatus newStatus) {
        StatusHistory history = new StatusHistory();
        history.setApplication(application);
        history.setOldStatus(oldStatus);
        history.setNewStatus(newStatus);
        historyRepository.save(history);
    }

    private JobApplication findOwned(Long id, Long userId) {
        return applicationRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Job application not found"));
    }

    private void validateSalary(JobApplicationRequest request) {
        if (request.getSalaryMin() != null && request.getSalaryMax() != null &&
                request.getSalaryMin().compareTo(request.getSalaryMax()) > 0) {
            throw new IllegalArgumentException(
                    "Minimum salary cannot be greater than maximum salary"
            );
        }
    }
}
