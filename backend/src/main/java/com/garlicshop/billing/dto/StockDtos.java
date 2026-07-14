package com.garlicshop.billing.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

public class StockDtos {
    public record StockEntryRequest(
            @NotNull LocalDate entryDate,
            @NotNull Long varietyId,
            Long supplierId,
            @NotNull @DecimalMin("0.001") BigDecimal quantityKg,
            @NotNull @DecimalMin("0.00") BigDecimal pricePerKg,
            String notes
    ) {}

    public record StockEntryResponse(
            Long id,
            LocalDate entryDate,
            Long varietyId,
            String varietyName,
            Long supplierId,
            String supplierName,
            BigDecimal quantityKg,
            BigDecimal pricePerKg,
            String notes
    ) {}

    public record CurrentStockRow(
            Long varietyId,
            String varietyName,
            BigDecimal totalInKg,
            BigDecimal soldKg,
            BigDecimal remainingKg,
            BigDecimal avgCostPerKg
    ) {}
}
