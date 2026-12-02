
package com.jobtrack.controller;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;

import com.jobtrack.dto.application.JobApplicationRequest;
import com.jobtrack.dto.application.JobApplicationResponse;
import com.jobtrack.dto.history.ChangeStatusRequest;
import com.jobtrack.dto.history.StatusHistoryResponse;
import com.jobtrack.entity.User;
import com.jobtrack.service.JobApplicationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
@SecurityRequirement(name = "bearerAuth")
public class JobApplicationController {

    private final JobApplicationService service;

    public JobApplicationController(JobApplicationService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<JobApplicationResponse> create(
            @Valid @RequestBody JobApplicationRequest request,
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.create(request, user.getId()));
    }

    @GetMapping
    public List<JobApplicationResponse> getAll(
            @RequestParam(required = false) Long companyId,
            @AuthenticationPrincipal User user
    ) {
        return companyId == null
                ? service.getAll(user.getId())
                : service.getByCompany(companyId, user.getId());
    }

    @GetMapping("/{id}")
    public JobApplicationResponse getById(
            @PathVariable Long id,
            @AuthenticationPrincipal User user
    ) {
        return service.getById(id, user.getId());
    }

    @PutMapping("/{id}")
    public JobApplicationResponse update(
            @PathVariable Long id,
            @Valid @RequestBody JobApplicationRequest request,
            @AuthenticationPrincipal User user
    ) {
        return service.update(id, request, user.getId());
    }

    @PatchMapping("/{id}/status")
    public JobApplicationResponse changeStatus(
            @PathVariable Long id,
            @Valid @RequestBody ChangeStatusRequest request,
            @AuthenticationPrincipal User user
    ) {
        return service.changeStatus(id, request.status(), user.getId());
    }

    @GetMapping("/{id}/history")
    public List<StatusHistoryResponse> getHistory(
            @PathVariable Long id,
            @AuthenticationPrincipal User user
    ) {
        return service.getHistory(id, user.getId());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal User user
    ) {
        service.delete(id, user.getId());
        return ResponseEntity.noContent().build();
    }
}