package com.garlicshop.billing.repository;

import com.garlicshop.billing.entity.StockEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface StockEntryRepository extends JpaRepository<StockEntry, Long> {

    List<StockEntry> findByEntryDateBetweenOrderByEntryDateDescIdDesc(LocalDate from, LocalDate to);

    List<StockEntry> findTop50ByOrderByEntryDateDescIdDesc();

    @Query("""
        select coalesce(sum(s.quantityKg), 0)
        from StockEntry s
        where s.variety.id = :varietyId
    """)
    BigDecimal totalStockedForVariety(Long varietyId);

    @Query("""
        select s.variety.id as varietyId,
               s.variety.name as varietyName,
               coalesce(sum(s.quantityKg), 0) as totalKg,
               coalesce(sum(s.quantityKg * s.pricePerKg) / nullif(sum(s.quantityKg), 0), 0) as avgCost
        from StockEntry s
        group by s.variety.id, s.variety.name
        order by s.variety.name
    """)
    List<StockAggregate> aggregateAllStock();

    interface StockAggregate {
        Long getVarietyId();
        String getVarietyName();
        BigDecimal getTotalKg();
        BigDecimal getAvgCost();
    }
}
