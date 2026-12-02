
package com.jobtrack.repository;

import com.jobtrack.entity.StatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StatusHistoryRepository extends JpaRepository<StatusHistory, Long> {

    List<StatusHistory> findByApplication_IdOrderByChangedAtAscIdAsc(Long applicationId);

    List<StatusHistory> findByApplication_User_IdOrderByChangedAtAscIdAsc(Long userId);
}
