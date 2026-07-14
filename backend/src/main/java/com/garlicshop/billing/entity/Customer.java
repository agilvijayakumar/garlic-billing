package com.garlicshop.billing.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "customers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(length = 20)
    private String phone;

    @Column(length = 20)
    private String gstin;

    @Column(length = 500)
    private String address;

    @Column(name = "credit_balance", nullable = false, precision = 14, scale = 2)
    private BigDecimal creditBalance;
}
