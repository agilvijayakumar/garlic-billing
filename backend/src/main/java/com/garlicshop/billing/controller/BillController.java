package com.garlicshop.billing.controller;

import com.garlicshop.billing.dto.BillDtos.*;
import com.garlicshop.billing.entity.PaymentMode;
import com.garlicshop.billing.service.BillingService;
import com.garlicshop.billing.service.PdfService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/bills")
public class BillController {

    private final BillingService billingService;
    private final PdfService pdfService;

    public BillController(BillingService billingService, PdfService pdfService) {
        this.billingService = billingService;
        this.pdfService = pdfService;
    }

    @PostMapping
    public BillResponse create(@Valid @RequestBody BillRequest req) {
        return billingService.create(req);
    }

    @GetMapping
    public Page<BillResponse> search(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) Long customerId,
            @RequestParam(required = false) PaymentMode mode,
            @RequestParam(required = false) String q,
            @PageableDefault(size = 25) Pageable pageable) {
        return billingService.search(from, to, customerId, mode, q, pageable);
    }

    @GetMapping("/{id}")
    public BillResponse get(@PathVariable Long id) {
        return billingService.get(id);
    }

    @PostMapping("/{id}/void")
    @PreAuthorize("hasRole('ADMIN')")
    public BillResponse voidBill(@PathVariable Long id, @Valid @RequestBody VoidBillRequest req) {
        return billingService.voidBill(id, req.reason());
    }

    @GetMapping("/{id}/pdf")
    public ResponseEntity<byte[]> pdf(@PathVariable Long id) {
        var bill = billingService.getEntity(id);
        byte[] bytes = pdfService.generateInvoice(bill);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_PDF_VALUE)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + bill.getBillNumber() + ".pdf\"")
                .body(bytes);
    }
}
