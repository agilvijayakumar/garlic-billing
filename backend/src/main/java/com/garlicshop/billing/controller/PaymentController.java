package com.garlicshop.billing.controller;

import com.garlicshop.billing.dto.PaymentDtos.*;
import com.garlicshop.billing.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService service;

    public PaymentController(PaymentService service) {
        this.service = service;
    }

    @PostMapping
    public List<PaymentResponse> create(@Valid @RequestBody PaymentRequest req) {
        return service.recordCustomerPayment(req);
    }
}
