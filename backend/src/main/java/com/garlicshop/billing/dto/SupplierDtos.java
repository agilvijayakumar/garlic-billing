package com.garlicshop.billing.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class SupplierDtos {
    public record SupplierRequest(
            @NotBlank @Size(max = 160) String name,
            @Size(max = 20) String phone,
            @Size(max = 500) String address,
            @Size(max = 20) String gstin
    ) {}

    public record SupplierResponse(
            Long id, String name, String phone, String address, String gstin
    ) {}
}
