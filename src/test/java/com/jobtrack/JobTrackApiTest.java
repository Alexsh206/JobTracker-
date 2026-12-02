
package com.jobtrack;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobtrack.entity.Company;
import com.jobtrack.repository.CompanyRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class JobTrackApiTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private ObjectMapper mapper;

    @Autowired
    private CompanyRepository companyRepository;

    @Test
    void swaggerDocumentationIsAvailable() throws Exception {
        mvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.info.title").value("JobTrack CRM API"));
    }

    @Test
    void protectedApiRequiresValidJwt() throws Exception {
        mvc.perform(get("/api/applications"))
                .andExpect(status().isUnauthorized());

        mvc.perform(get("/api/applications")
                        .header("Authorization", "Bearer invalid.token.value"))
                .andExpect(status().isUnauthorized());

        mvc.perform(patch("/api/applications/1/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"HR_INTERVIEW\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void registrationAndLoginWork() throws Exception {
        register("login-test@example.com");

        mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "email", "login-test@example.com",
                                "password", "TestPassword123!"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.user.email")
                        .value("login-test@example.com"));

        mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "email", "login-test@example.com",
                                "password", "wrong-password"
                        ))))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void statusHistoryAndOwnershipWork() throws Exception {
        String firstToken = register("first-user@example.com");
        String secondToken = register("second-user@example.com");

        Company company = new Company();
        company.setName("QA Test Company");
        company.setGlobal(true);
        company.setCountry("Ukraine");
        company = companyRepository.save(company);

        String request = mapper.writeValueAsString(Map.of(
                "jobTitle", "Junior QA Analyst",
                "companyId", company.getId(),
                "status", "APPLIED"
        ));

        String created = mvc.perform(post("/api/applications")
                        .header("Authorization", "Bearer " + firstToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("APPLIED"))
                .andReturn().getResponse().getContentAsString();

        long applicationId = mapper.readTree(created).get("id").asLong();
        String url = "/api/applications/" + applicationId;

        mvc.perform(patch(url + "/status")
                        .header("Authorization", "Bearer " + firstToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"HR_INTERVIEW\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("HR_INTERVIEW"));

        mvc.perform(get(url + "/history")
                        .header("Authorization", "Bearer " + firstToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].newStatus").value("APPLIED"))
                .andExpect(jsonPath("$[1].oldStatus").value("APPLIED"))
                .andExpect(jsonPath("$[1].newStatus").value("HR_INTERVIEW"));

        mvc.perform(get(url)
                        .header("Authorization", "Bearer " + secondToken))
                .andExpect(status().isNotFound());

        mvc.perform(patch(url + "/status")
                        .header("Authorization", "Bearer " + secondToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"OFFER\"}"))
                .andExpect(status().isNotFound());

        mvc.perform(get(url + "/history")
                        .header("Authorization", "Bearer " + secondToken))
                .andExpect(status().isNotFound());
    }

    private String register(String email) throws Exception {
        String request = mapper.writeValueAsString(Map.of(
                "fullName", "Test User",
                "email", email,
                "password", "TestPassword123!"
        ));

        String response = mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        JsonNode body = mapper.readTree(response);
        return body.get("accessToken").asText();
    }
}
