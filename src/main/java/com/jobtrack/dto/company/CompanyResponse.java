package com.jobtrack.dto.company;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class CompanyResponse {

    private Long id;

    private String name;

    private String website;

    private String careerPageUrl;

    private String industry;

    private String country;

    private String city;

    private String description;

    private String logoUrl;

    private boolean global;

    private LocalDateTime createdAt;
}