
package com.jobtrack.config;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobtrack.entity.Company;
import com.jobtrack.repository.CompanyRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@ConditionalOnProperty(
        name = "app.seed.enabled",
        havingValue = "true",
        matchIfMissing = true
)
@Component
public class CompanyCatalogSeeder implements ApplicationRunner {

    private final CompanyRepository companyRepository;
    private final ObjectMapper objectMapper;

    public CompanyCatalogSeeder(
            CompanyRepository companyRepository,
            ObjectMapper objectMapper
    ) {
        this.companyRepository = companyRepository;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws Exception {

        var resource = new ClassPathResource("companies_seed.json");

        try (var input = resource.getInputStream()) {

            JsonNode companies = objectMapper.readTree(input);

            if (!companies.isArray()) {
                throw new IllegalStateException(
                        "companies_seed.json must contain an array"
                );
            }

            int added = 0;

            for (JsonNode item : companies) {

                String name = item.path("name").asText("").trim();
                String industry = item.path("industry")
                        .asText("").trim();

                if (name.isBlank()) {
                    continue;
                }

                if (companyRepository.existsByNameIgnoreCase(name)) {
                    continue;
                }

                Company company = new Company();

                company.setName(name);
                company.setIndustry(industry);
                company.setGlobal(true);
                company.setCountry("Ukraine");

                companyRepository.save(company);

                added++;
            }

            System.out.println(
                    "Company catalog initialized. Added: " + added
            );
        }
    }
}
