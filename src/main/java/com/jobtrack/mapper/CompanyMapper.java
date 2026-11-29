package com.jobtrack.mapper;

import com.jobtrack.dto.company.CompanyRequest;
import com.jobtrack.dto.company.CompanyResponse;
import com.jobtrack.entity.Company;
import org.springframework.stereotype.Component;

@Component
public class CompanyMapper {

    public Company toEntity(CompanyRequest request) {
        return Company.builder()
                .name(request.getName())
                .website(request.getWebsite())
                .careerPageUrl(request.getCareerPageUrl())
                .industry(request.getIndustry())
                .country(request.getCountry())
                .city(request.getCity())
                .description(request.getDescription())
                .logoUrl(request.getLogoUrl())
                .global(request.isGlobal())
                .build();
    }

    public CompanyResponse toResponse(Company company) {
        return CompanyResponse.builder()
                .id(company.getId())
                .name(company.getName())
                .website(company.getWebsite())
                .careerPageUrl(company.getCareerPageUrl())
                .industry(company.getIndustry())
                .country(company.getCountry())
                .city(company.getCity())
                .description(company.getDescription())
                .logoUrl(company.getLogoUrl())
                .global(company.isGlobal())
                .createdAt(company.getCreatedAt())
                .build();
    }

    public void updateEntity(Company company, CompanyRequest request) {
        company.setName(request.getName());
        company.setWebsite(request.getWebsite());
        company.setCareerPageUrl(request.getCareerPageUrl());
        company.setIndustry(request.getIndustry());
        company.setCountry(request.getCountry());
        company.setCity(request.getCity());
        company.setDescription(request.getDescription());
        company.setLogoUrl(request.getLogoUrl());
        company.setGlobal(request.isGlobal());
    }
}