package com.garlicshop.billing.service;

import com.garlicshop.billing.dto.DashboardDtos.*;
import com.garlicshop.billing.entity.PaymentMode;
import com.garlicshop.billing.repository.BillRepository;
import com.garlicshop.billing.repository.CustomerRepository;
import com.garlicshop.billing.util.MoneyUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final BillRepository billRepo;
    private final CustomerRepository customerRepo;
    private final StockService stockService;

    public DashboardService(BillRepository billRepo, CustomerRepository customerRepo, StockService stockService) {
        this.billRepo = billRepo;
        this.customerRepo = customerRepo;
        this.stockService = stockService;
    }

    public DashboardResponse summary() {
        LocalDate today = LocalDate.now();
        BigDecimal todayTotal = MoneyUtils.money(billRepo.totalSalesOn(today));
        long billCount = billRepo.countByBillDate(today);

        Map<PaymentMode, BigDecimal> byMode = billRepo.salesByPaymentMode(today, today).stream()
                .collect(java.util.stream.Collectors.toMap(BillRepository.PaymentModeTotal::getMode,
                        pmt -> pmt.getTotal() == null ? BigDecimal.ZERO : pmt.getTotal()));

        BigDecimal cash = MoneyUtils.money(byMode.getOrDefault(PaymentMode.CASH, BigDecimal.ZERO));
        BigDecimal online = MoneyUtils.money(byMode.getOrDefault(PaymentMode.ONLINE, BigDecimal.ZERO));
        BigDecimal credit = MoneyUtils.money(byMode.getOrDefault(PaymentMode.CREDIT, BigDecimal.ZERO));

        BigDecimal outstanding = customerRepo.findAll().stream()
                .map(c -> c.getCreditBalance() == null ? BigDecimal.ZERO : c.getCreditBalance())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<VarietyTopSeller> tops = billRepo.salesByVariety(today, today).stream()
                .limit(3)
                .map(v -> new VarietyTopSeller(
                        v.getVarietyName(),
                        v.getQtyKg() == null ? BigDecimal.ZERO : v.getQtyKg(),
                        v.getRevenue() == null ? BigDecimal.ZERO : v.getRevenue()))
                .toList();

        return new DashboardResponse(
                todayTotal,
                billCount,
                cash,
                online,
                credit,
                MoneyUtils.money(outstanding),
                tops,
                stockService.currentStock()
        );
    }
}
