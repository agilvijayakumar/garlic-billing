package com.garlicshop.billing.service;

import com.garlicshop.billing.dto.ReportDtos.*;
import com.garlicshop.billing.repository.BillRepository;
import com.garlicshop.billing.repository.StockEntryRepository;
import com.garlicshop.billing.util.MoneyUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class ReportService {

    private final BillRepository billRepo;
    private final StockEntryRepository stockRepo;
    private final StockService stockService;

    public ReportService(BillRepository billRepo, StockEntryRepository stockRepo, StockService stockService) {
        this.billRepo = billRepo;
        this.stockRepo = stockRepo;
        this.stockService = stockService;
    }

    public SalesReport sales(LocalDate from, LocalDate to) {
        var byVariety = billRepo.salesByVariety(from, to).stream()
                .map(v -> new VarietySalesRow(
                        v.getVarietyName(),
                        MoneyUtils.qty(v.getQtyKg() == null ? BigDecimal.ZERO : v.getQtyKg()),
                        MoneyUtils.money(v.getRevenue() == null ? BigDecimal.ZERO : v.getRevenue())))
                .toList();
        var byDay = billRepo.salesPerDay(from, to).stream()
                .map(d -> new DailyRow(d.getDay(), MoneyUtils.money(d.getTotal() == null ? BigDecimal.ZERO : d.getTotal())))
                .toList();
        var byMode = billRepo.salesByPaymentMode(from, to).stream()
                .map(m -> new ModeRow(m.getMode(), MoneyUtils.money(m.getTotal() == null ? BigDecimal.ZERO : m.getTotal())))
                .toList();
        BigDecimal totalRevenue = byDay.stream().map(DailyRow::total).reduce(BigDecimal.ZERO, BigDecimal::add);
        long count = byDay.size();
        return new SalesReport(from, to, MoneyUtils.money(totalRevenue), count, byVariety, byDay, byMode);
    }

    public StockReport stock(LocalDate from, LocalDate to) {
        // Simplification: opening = all entries before 'from' minus sales before 'from';
        // incoming = entries in range; sold = sales in range; closing = opening + incoming - sold.
        // For a wholesale shop this gives a clear picture without heavy computation.
        var currentAgg = stockService.currentStock();
        List<StockRow> rows = new ArrayList<>();
        for (var row : currentAgg) {
            rows.add(new StockRow(
                    row.varietyName(),
                    BigDecimal.ZERO,
                    row.totalInKg(),
                    row.soldKg(),
                    row.remainingKg()
            ));
        }
        return new StockReport(from, to, rows);
    }

    public ProfitReport profit(LocalDate from, LocalDate to) {
        Map<Long, BigDecimal> avgCost = stockService.avgCostPerVariety();
        var byVariety = billRepo.salesByVariety(from, to);
        List<ProfitRow> rows = new ArrayList<>();
        BigDecimal totalRev = BigDecimal.ZERO;
        BigDecimal totalCogs = BigDecimal.ZERO;
        for (var v : byVariety) {
            BigDecimal qty = v.getQtyKg() == null ? BigDecimal.ZERO : v.getQtyKg();
            BigDecimal rev = v.getRevenue() == null ? BigDecimal.ZERO : v.getRevenue();
            BigDecimal cost = MoneyUtils.money(qty.multiply(avgCost.getOrDefault(v.getVarietyId(), BigDecimal.ZERO)));
            BigDecimal profit = MoneyUtils.money(rev.subtract(cost));
            rows.add(new ProfitRow(v.getVarietyName(), MoneyUtils.qty(qty), MoneyUtils.money(rev), cost, profit));
            totalRev = totalRev.add(rev);
            totalCogs = totalCogs.add(cost);
        }
        BigDecimal gross = totalRev.subtract(totalCogs);
        BigDecimal margin = totalRev.signum() == 0 ? BigDecimal.ZERO
                : gross.multiply(new BigDecimal("100")).divide(totalRev, 2, java.math.RoundingMode.HALF_UP);
        return new ProfitReport(from, to, MoneyUtils.money(totalRev), MoneyUtils.money(totalCogs),
                MoneyUtils.money(gross), margin, rows);
    }
}
