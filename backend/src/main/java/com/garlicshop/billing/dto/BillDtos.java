package com.garlicshop.billing.dto;

import com.garlicshop.billing.entity.PaymentMode;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class BillDtos {

    public record BillItemRequest(
            @NotNull Long varietyId,
            @NotNull @DecimalMin("0.001") BigDecimal quantityKg,
            @NotNull @DecimalMin("0.00") BigDecimal pricePerKg,
            @NotNull @DecimalMin("0.00") @DecimalMax("100.00") BigDecimal gstRate
    ) {}

    public record BillRequest(
            @NotNull LocalDate billDate,
            Long customerId,
            @NotNull PaymentMode paymentMode,
            @NotNull @DecimalMin("0.00") BigDecimal paidAmount,
            @NotEmpty @Valid List<BillItemRequest> items
    ) {}

    public record BillItemResponse(
            Long id,
            Long varietyId,
            String varietyName,
            BigDecimal quantityKg,
            BigDecimal pricePerKg,
            BigDecimal gstRate,
            BigDecimal lineSubtotal,
            BigDecimal lineGst,
            BigDecimal lineTotal
    ) {}

    public record BillResponse(
            Long id,
            String billNumber,
            LocalDate billDate,
            Long customerId,
            String customerName,
            String customerPhone,
            String customerGstin,
            String customerAddress,
            BigDecimal subtotal,
            BigDecimal gstAmount,
            BigDecimal total,
            BigDecimal paidAmount,
            BigDecimal balance,
            PaymentMode paymentMode,
            String status,
            String createdBy,
            List<BillItemResponse> items
    ) {}

    public record VoidBillRequest(
            @NotBlank @Size(max = 500) String reason
    ) {}
}
