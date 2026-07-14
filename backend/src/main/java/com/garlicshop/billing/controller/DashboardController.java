package com.garlicshop.billing.controller;

import com.garlicshop.billing.dto.DashboardDtos.DashboardResponse;
import com.garlicshop.billing.service.DashboardService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService service;

    public DashboardController(DashboardService service) {
        this.service = service;
    }

    @GetMapping("/summary")
    public DashboardResponse summary() {
        return service.summary();
    }
}
