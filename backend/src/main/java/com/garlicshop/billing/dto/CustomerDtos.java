package com.garlicshop.billing.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public class CustomerDtos {
    public record CustomerRequest(
            @NotBlank @Size(max = 160) String name,
            @Size(max = 20) String phone,
            @Size(max = 20) String gstin,
            @Size(max = 500) String address
    ) {}

    public record CustomerResponse(
            Long id, String name, String phone, String gstin, String address, BigDecimal creditBalance
    ) {}
}
