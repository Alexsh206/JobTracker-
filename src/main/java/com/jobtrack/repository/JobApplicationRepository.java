package com.jobtrack.repository;

import com.jobtrack.entity.JobApplication;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {

    List<JobApplication> findAllByOrderByCreatedAtDesc();

    List<JobApplication> findByCompanyId(Long companyId);

    long countByCompanyId(Long companyId);
}