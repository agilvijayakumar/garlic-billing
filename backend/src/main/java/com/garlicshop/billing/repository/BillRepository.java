package com.garlicshop.billing.repository;

import com.garlicshop.billing.entity.Bill;
import com.garlicshop.billing.entity.BillStatus;
import com.garlicshop.billing.entity.PaymentMode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface BillRepository extends JpaRepository<Bill, Long>, JpaSpecificationExecutor<Bill> {

    @Query("""
        select coalesce(count(b), 0)
        from Bill b
        where b.billDate = :date
    """)
    long countByBillDate(LocalDate date);

    @Query("""
        select coalesce(sum(b.total), 0)
        from Bill b
        where b.billDate = :date and b.status = 'ACTIVE'
    """)
    BigDecimal totalSalesOn(LocalDate date);

    @Query("""
        select b.paymentMode as mode, coalesce(sum(b.total), 0) as total
        from Bill b
        where b.billDate between :from and :to and b.status = 'ACTIVE'
        group by b.paymentMode
    """)
    List<PaymentModeTotal> salesByPaymentMode(LocalDate from, LocalDate to);

    @Query("""
        select bi.variety.id as varietyId,
               bi.variety.name as varietyName,
               coalesce(sum(bi.quantityKg), 0) as qtyKg,
               coalesce(sum(bi.lineTotal), 0) as revenue
        from BillItem bi
        where bi.bill.billDate between :from and :to and bi.bill.status = 'ACTIVE'
        group by bi.variety.id, bi.variety.name
        order by revenue desc
    """)
    List<VarietySales> salesByVariety(LocalDate from, LocalDate to);

    @Query("""
        select bi.variety.id as varietyId,
               coalesce(sum(bi.quantityKg), 0) as qtyKg
        from BillItem bi
        where bi.bill.status = 'ACTIVE'
        group by bi.variety.id
    """)
    List<VarietyQuantity> soldQuantityByVariety();

    @Query("""
        select b.billDate as day, coalesce(sum(b.total), 0) as total
        from Bill b
        where b.billDate between :from and :to and b.status = 'ACTIVE'
        group by b.billDate
        order by b.billDate
    """)
    List<DailyTotal> salesPerDay(LocalDate from, LocalDate to);

    List<Bill> findByCustomerIdAndStatusOrderByBillDateAscIdAsc(Long customerId, BillStatus status);

    interface PaymentModeTotal {
        PaymentMode getMode();
        BigDecimal getTotal();
    }

    interface VarietySales {
        Long getVarietyId();
        String getVarietyName();
        BigDecimal getQtyKg();
        BigDecimal getRevenue();
    }

    interface VarietyQuantity {
        Long getVarietyId();
        BigDecimal getQtyKg();
    }

    interface DailyTotal {
        LocalDate getDay();
        BigDecimal getTotal();
    }
}
