package com.jobtrack.controller;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;

import com.jobtrack.dto.company.CompanyRequest;
import com.jobtrack.dto.company.CompanyResponse;
import com.jobtrack.service.CompanyService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies")
@SecurityRequirement(name = "bearerAuth")
public class CompanyController {

    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
        this.companyService = companyService;
    }

    @PostMapping
    public ResponseEntity<CompanyResponse> create(
            @Valid @RequestBody CompanyRequest request
    ) {

        CompanyResponse company = companyService.create(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(company);
    }

    @GetMapping
    public List<CompanyResponse> getAll(
            @RequestParam(required = false) String search
    ) {
        return companyService.getAll(search);
    }

    @GetMapping("/{id}")
    public CompanyResponse getById(
            @PathVariable Long id
    ) {
        return companyService.getById(id);
    }

    @PutMapping("/{id}")
    public CompanyResponse update(
            @PathVariable Long id,
            @Valid @RequestBody CompanyRequest request
    ) {
        return companyService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id
    ) {

        companyService.delete(id);

        return ResponseEntity.noContent().build();
    }
}