package com.garlicshop.billing.service;

import com.garlicshop.billing.dto.StockDtos.*;
import com.garlicshop.billing.entity.StockEntry;
import com.garlicshop.billing.entity.Supplier;
import com.garlicshop.billing.entity.Variety;
import com.garlicshop.billing.exception.ApiException;
import com.garlicshop.billing.repository.BillRepository;
import com.garlicshop.billing.repository.StockEntryRepository;
import com.garlicshop.billing.repository.SupplierRepository;
import com.garlicshop.billing.repository.VarietyRepository;
import com.garlicshop.billing.util.MoneyUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class StockService {

    private final StockEntryRepository stockRepo;
    private final BillRepository billRepo;
    private final VarietyRepository varietyRepo;
    private final SupplierRepository supplierRepo;
    private final CurrentUserService currentUser;

    public StockService(StockEntryRepository stockRepo, BillRepository billRepo,
                        VarietyRepository varietyRepo, SupplierRepository supplierRepo,
                        CurrentUserService currentUser) {
        this.stockRepo = stockRepo;
        this.billRepo = billRepo;
        this.varietyRepo = varietyRepo;
        this.supplierRepo = supplierRepo;
        this.currentUser = currentUser;
    }

    public StockEntryResponse create(StockEntryRequest req) {
        Variety v = varietyRepo.findById(req.varietyId()).orElseThrow(() -> ApiException.notFound("Variety"));
        Supplier s = req.supplierId() == null ? null
                : supplierRepo.findById(req.supplierId()).orElseThrow(() -> ApiException.notFound("Supplier"));
        StockEntry se = StockEntry.builder()
                .entryDate(req.entryDate())
                .variety(v)
                .supplier(s)
                .quantityKg(MoneyUtils.qty(req.quantityKg()))
                .pricePerKg(MoneyUtils.money(req.pricePerKg()))
                .notes(req.notes())
                .createdBy(currentUser.requireCurrentUser())
                .build();
        return toDto(stockRepo.save(se));
    }

    @Transactional(readOnly = true)
    public List<StockEntryResponse> list(LocalDate from, LocalDate to) {
        List<StockEntry> items;
        if (from != null && to != null) {
            items = stockRepo.findByEntryDateBetweenOrderByEntryDateDescIdDesc(from, to);
        } else {
            items = stockRepo.findTop50ByOrderByEntryDateDescIdDesc();
        }
        return items.stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<CurrentStockRow> currentStock() {
        var aggs = stockRepo.aggregateAllStock();
        var soldByVariety = billRepo.soldQuantityByVariety().stream()
                .collect(Collectors.toMap(BillRepositoryQtyHelper::vid, BillRepositoryQtyHelper::qty));
        return aggs.stream().map(a -> {
            BigDecimal totalIn = a.getTotalKg() == null ? BigDecimal.ZERO : a.getTotalKg();
            BigDecimal sold = soldByVariety.getOrDefault(a.getVarietyId(), BigDecimal.ZERO);
            BigDecimal remaining = totalIn.subtract(sold);
            return new CurrentStockRow(
                    a.getVarietyId(),
                    a.getVarietyName(),
                    MoneyUtils.qty(totalIn),
                    MoneyUtils.qty(sold),
                    MoneyUtils.qty(remaining),
                    MoneyUtils.money(a.getAvgCost() == null ? BigDecimal.ZERO : a.getAvgCost())
            );
        }).toList();
    }

    /** Weighted average purchase cost per variety across all entries. */
    @Transactional(readOnly = true)
    public Map<Long, BigDecimal> avgCostPerVariety() {
        Map<Long, BigDecimal> map = new HashMap<>();
        for (var a : stockRepo.aggregateAllStock()) {
            map.put(a.getVarietyId(), a.getAvgCost() == null ? BigDecimal.ZERO : a.getAvgCost());
        }
        return map;
    }

    private StockEntryResponse toDto(StockEntry se) {
        return new StockEntryResponse(
                se.getId(),
                se.getEntryDate(),
                se.getVariety().getId(),
                se.getVariety().getName(),
                se.getSupplier() == null ? null : se.getSupplier().getId(),
                se.getSupplier() == null ? null : se.getSupplier().getName(),
                se.getQuantityKg(),
                se.getPricePerKg(),
                se.getNotes()
        );
    }

    // Small local helper to work around projection interface generics with maps.
    private static final class BillRepositoryQtyHelper {
        static Long vid(com.garlicshop.billing.repository.BillRepository.VarietyQuantity vq) { return vq.getVarietyId(); }
        static BigDecimal qty(com.garlicshop.billing.repository.BillRepository.VarietyQuantity vq) {
            return vq.getQtyKg() == null ? BigDecimal.ZERO : vq.getQtyKg();
        }
    }
}
