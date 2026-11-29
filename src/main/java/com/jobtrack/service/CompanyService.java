package com.jobtrack.service;

import com.jobtrack.dto.company.CompanyRequest;
import com.jobtrack.dto.company.CompanyResponse;
import com.jobtrack.entity.Company;
import com.jobtrack.exception.DuplicateResourceException;
import com.jobtrack.exception.ResourceNotFoundException;
import com.jobtrack.mapper.CompanyMapper;
import com.jobtrack.repository.CompanyRepository;
import com.jobtrack.repository.JobApplicationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final CompanyMapper companyMapper;

    public CompanyService(
            CompanyRepository companyRepository,
            JobApplicationRepository jobApplicationRepository,
            CompanyMapper companyMapper
    ) {
        this.companyRepository = companyRepository;
        this.jobApplicationRepository = jobApplicationRepository;
        this.companyMapper = companyMapper;
    }

    public CompanyResponse create(CompanyRequest request) {

        if (companyRepository.existsByNameIgnoreCase(request.getName())) {
            throw new DuplicateResourceException(
                    "Company with name '" + request.getName() + "' already exists"
            );
        }

        Company company = companyMapper.toEntity(request);

        Company savedCompany = companyRepository.save(company);

        return companyMapper.toResponse(savedCompany);
    }

    @Transactional(readOnly = true)
    public List<CompanyResponse> getAll(String search) {

        List<Company> companies;

        if (search == null || search.isBlank()) {
            companies = companyRepository.findAll();
        } else {
            companies =
                    companyRepository
                            .findByNameContainingIgnoreCaseOrderByNameAsc(search);
        }

        return companies.stream()
                .map(companyMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CompanyResponse getById(Long id) {

        Company company = findEntityById(id);

        return companyMapper.toResponse(company);
    }

    public CompanyResponse update(
            Long id,
            CompanyRequest request
    ) {

        Company company = findEntityById(id);

        if (
                companyRepository.existsByNameIgnoreCaseAndIdNot(
                        request.getName(),
                        id
                )
        ) {
            throw new DuplicateResourceException(
                    "Company with name '" + request.getName() + "' already exists"
            );
        }

        companyMapper.updateEntity(company, request);

        Company updatedCompany = companyRepository.save(company);

        return companyMapper.toResponse(updatedCompany);
    }

    public void delete(Long id) {

        Company company = findEntityById(id);

        long applicationsCount =
                jobApplicationRepository.countByCompanyId(id);

        if (applicationsCount > 0) {
            throw new IllegalStateException(
                    "Company cannot be deleted because it has job applications"
            );
        }

        companyRepository.delete(company);
    }

    @Transactional(readOnly = true)
    public Company findEntityById(Long id) {

        return companyRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Company with id " + id + " not found"
                        )
                );
    }
}