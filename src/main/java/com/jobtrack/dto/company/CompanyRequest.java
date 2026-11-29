package com.jobtrack.dto.company;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CompanyRequest {

    @NotBlank(message = "Company name is required")
    @Size(max = 255)
    private String name;

    @Size(max = 500)
    private String website;

    @Size(max = 500)
    private String careerPageUrl;

    @Size(max = 255)
    private String industry;

    @Size(max = 255)
    private String country;

    @Size(max = 255)
    private String city;

    @Size(max = 2000)
    private String description;

    @Size(max = 1000)
    private String logoUrl;

    private boolean global;
}