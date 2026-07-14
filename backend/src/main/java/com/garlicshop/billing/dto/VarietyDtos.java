package com.garlicshop.billing.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public class VarietyDtos {
    public record VarietyRequest(
            @NotBlank @Size(max = 120) String name,
            @NotNull @DecimalMin("0.0") @DecimalMax("100.0") BigDecimal defaultGstRate,
            Boolean active
    ) {}

    public record VarietyResponse(
            Long id, String name, BigDecimal defaultGstRate, boolean active
    ) {}
}
