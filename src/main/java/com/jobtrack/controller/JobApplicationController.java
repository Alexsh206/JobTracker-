package com.jobtrack.controller;

import com.jobtrack.dto.application.JobApplicationRequest;
import com.jobtrack.dto.application.JobApplicationResponse;
import com.jobtrack.service.JobApplicationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class JobApplicationController {

    private final JobApplicationService jobApplicationService;

    public JobApplicationController(
            JobApplicationService jobApplicationService
    ) {
        this.jobApplicationService = jobApplicationService;
    }

    @PostMapping
    public ResponseEntity<JobApplicationResponse> create(
            @Valid @RequestBody JobApplicationRequest request
    ) {

        JobApplicationResponse application =
                jobApplicationService.create(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(application);
    }

    @GetMapping
    public List<JobApplicationResponse> getAll(
            @RequestParam(required = false) Long companyId
    ) {

        if (companyId != null) {
            return jobApplicationService.getByCompany(companyId);
        }

        return jobApplicationService.getAll();
    }

    @GetMapping("/{id}")
    public JobApplicationResponse getById(
            @PathVariable Long id
    ) {

        return jobApplicationService.getById(id);
    }

    @PutMapping("/{id}")
    public JobApplicationResponse update(
            @PathVariable Long id,
            @Valid @RequestBody JobApplicationRequest request
    ) {

        return jobApplicationService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id
    ) {

        jobApplicationService.delete(id);

        return ResponseEntity.noContent().build();
    }
}