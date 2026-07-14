package com.garlicshop.billing.dto;

import com.garlicshop.billing.entity.PaymentMode;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

public class PaymentDtos {
    public record PaymentRequest(
            @NotNull Long customerId,
            @NotNull @DecimalMin("0.01") BigDecimal amount,
            @NotNull PaymentMode mode,
            @Size(max = 100) String referenceNo,
            @NotNull LocalDate paymentDate
    ) {}

    public record PaymentResponse(
            Long id,
            Long customerId,
            String customerName,
            Long billId,
            String billNumber,
            BigDecimal amount,
            PaymentMode mode,
            String referenceNo,
            LocalDate paymentDate
    ) {}
}
