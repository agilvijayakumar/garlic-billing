package com.garlicshop.billing.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public class SettingsDtos {
    public record SettingsRequest(
            @NotBlank @Size(max = 200) String shopName,
            @Size(max = 500) String address,
            @Size(max = 20) String gstin,
            @Size(max = 20) String phone,
            @NotNull @DecimalMin("0.0") @DecimalMax("100.0") BigDecimal defaultGstRate,
            @Size(max = 10) String billNumberPrefix,
            @Size(max = 5) String stateCode
    ) {}

    public record SettingsResponse(
            String shopName,
            String address,
            String gstin,
            String phone,
            String logoPath,
            BigDecimal defaultGstRate,
            String billNumberPrefix,
            String stateCode
    ) {}
}
