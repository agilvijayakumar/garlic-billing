package com.garlicshop.billing.controller;

import com.garlicshop.billing.dto.ReportDtos.*;
import com.garlicshop.billing.service.CsvService;
import com.garlicshop.billing.service.ReportService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;
    private final CsvService csvService;

    public ReportController(ReportService reportService, CsvService csvService) {
        this.reportService = reportService;
        this.csvService = csvService;
    }

    @GetMapping("/sales")
    public ResponseEntity<?> sales(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) String format) {
        SalesReport r = reportService.sales(from, to);
        if ("csv".equalsIgnoreCase(format)) return csv(csvService.salesToCsv(r), "sales", from, to);
        return ResponseEntity.ok(r);
    }

    @GetMapping("/stock")
    public ResponseEntity<?> stock(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) String format) {
        StockReport r = reportService.stock(from, to);
        if ("csv".equalsIgnoreCase(format)) return csv(csvService.stockToCsv(r), "stock", from, to);
        return ResponseEntity.ok(r);
    }

    @GetMapping("/profit")
    public ResponseEntity<?> profit(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) String format) {
        ProfitReport r = reportService.profit(from, to);
        if ("csv".equalsIgnoreCase(format)) return csv(csvService.profitToCsv(r), "profit", from, to);
        return ResponseEntity.ok(r);
    }

    private ResponseEntity<byte[]> csv(String body, String kind, LocalDate from, LocalDate to) {
        String name = String.format("%s_%s_%s.csv", kind, from, to);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, "text/csv; charset=utf-8")
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + name + "\"")
                .body(body.getBytes());
    }
}
