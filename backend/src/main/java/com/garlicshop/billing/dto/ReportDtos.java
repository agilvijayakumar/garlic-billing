package com.garlicshop.billing.dto;

import com.garlicshop.billing.entity.PaymentMode;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class ReportDtos {
    public record SalesReport(
            LocalDate from,
            LocalDate to,
            BigDecimal totalRevenue,
            long billCount,
            List<VarietySalesRow> byVariety,
            List<DailyRow> byDay,
            List<ModeRow> byMode
    ) {}

    public record VarietySalesRow(String varietyName, BigDecimal quantityKg, BigDecimal revenue) {}
    public record DailyRow(LocalDate day, BigDecimal total) {}
    public record ModeRow(PaymentMode mode, BigDecimal total) {}

    public record StockReport(
            LocalDate from,
            LocalDate to,
            List<StockRow> rows
    ) {}

    public record StockRow(
            String varietyName,
            BigDecimal opening,
            BigDecimal incoming,
            BigDecimal sold,
            BigDecimal closing
    ) {}

    public record ProfitReport(
            LocalDate from,
            LocalDate to,
            BigDecimal totalRevenue,
            BigDecimal totalCogs,
            BigDecimal grossProfit,
            BigDecimal marginPercent,
            List<ProfitRow> byVariety
    ) {}

    public record ProfitRow(
            String varietyName,
            BigDecimal quantityKg,
            BigDecimal revenue,
            BigDecimal cogs,
            BigDecimal profit
    ) {}
}
