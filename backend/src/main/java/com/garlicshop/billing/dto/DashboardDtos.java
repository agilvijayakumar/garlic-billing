package com.garlicshop.billing.dto;

import java.math.BigDecimal;
import java.util.List;

public class DashboardDtos {
    public record DashboardResponse(
            BigDecimal todaySalesTotal,
            long todayBillCount,
            BigDecimal todayCashTotal,
            BigDecimal todayOnlineTotal,
            BigDecimal todayCreditTotal,
            BigDecimal outstandingCredit,
            List<VarietyTopSeller> topVarietiesToday,
            List<StockDtos.CurrentStockRow> currentStock
    ) {}

    public record VarietyTopSeller(
            String varietyName,
            BigDecimal quantityKg,
            BigDecimal revenue
    ) {}
}
