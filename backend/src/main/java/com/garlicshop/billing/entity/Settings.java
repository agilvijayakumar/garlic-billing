package com.garlicshop.billing.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "settings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Settings {

    @Id
    private Long id;

    @Column(name = "shop_name", nullable = false, length = 200)
    private String shopName;

    @Column(length = 500)
    private String address;

    @Column(length = 20)
    private String gstin;

    @Column(length = 20)
    private String phone;

    @Column(name = "logo_path", length = 400)
    private String logoPath;

    @Column(name = "default_gst_rate", nullable = false, precision = 5, scale = 2)
    private BigDecimal defaultGstRate;

    @Column(name = "bill_number_prefix", length = 10)
    private String billNumberPrefix;

    @Column(name = "state_code", length = 5)
    private String stateCode;
}
