package com.garlicshop.billing.controller;

import com.garlicshop.billing.dto.StockDtos.*;
import com.garlicshop.billing.service.StockService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/stock")
public class StockController {

    private final StockService service;

    public StockController(StockService service) {
        this.service = service;
    }

    @PostMapping("/entries")
    public StockEntryResponse create(@Valid @RequestBody StockEntryRequest req) {
        return service.create(req);
    }

    @GetMapping("/entries")
    public List<StockEntryResponse> list(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return service.list(from, to);
    }

    @GetMapping("/current")
    public List<CurrentStockRow> current() {
        return service.currentStock();
    }
}
