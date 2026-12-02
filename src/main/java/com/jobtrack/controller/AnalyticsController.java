
package com.jobtrack.controller;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import com.jobtrack.dto.analytics.AnalyticsResponse;
import com.jobtrack.entity.User;
import com.jobtrack.service.AnalyticsService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analytics")
@SecurityRequirement(name = "bearerAuth")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/overview")
    public AnalyticsResponse getOverview(@AuthenticationPrincipal User user) {
        return analyticsService.getOverview(user.getId());
    }
}
