package com.garlicshop.billing.service;

import com.garlicshop.billing.dto.BillDtos.*;
import com.garlicshop.billing.entity.*;
import com.garlicshop.billing.exception.ApiException;
import com.garlicshop.billing.repository.*;
import com.garlicshop.billing.util.MoneyUtils;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional
public class BillingService {

    private final BillRepository billRepo;
    private final CustomerRepository customerRepo;
    private final VarietyRepository varietyRepo;
    private final StockService stockService;
    private final SettingsRepository settingsRepo;
    private final CurrentUserService currentUser;

    public BillingService(BillRepository billRepo, CustomerRepository customerRepo,
                          VarietyRepository varietyRepo, StockService stockService,
                          SettingsRepository settingsRepo, CurrentUserService currentUser) {
        this.billRepo = billRepo;
        this.customerRepo = customerRepo;
        this.varietyRepo = varietyRepo;
        this.stockService = stockService;
        this.settingsRepo = settingsRepo;
        this.currentUser = currentUser;
    }

    public BillResponse create(BillRequest req) {
        Customer customer = null;
        if (req.customerId() != null) {
            customer = customerRepo.findById(req.customerId())
                    .orElseThrow(() -> ApiException.notFound("Customer"));
        } else if (req.paymentMode() == PaymentMode.CREDIT) {
            throw ApiException.badRequest("Credit sale requires a customer");
        }

        // Optional stock guard: warn (but do NOT block) if selling more than currently in stock.
        // For a wholesale shop this is acceptable — the owner can back-fill stock entries later.

        Bill bill = Bill.builder()
                .billDate(req.billDate())
                .customer(customer)
                .paymentMode(req.paymentMode())
                .status(BillStatus.ACTIVE)
                .subtotal(BigDecimal.ZERO)
                .gstAmount(BigDecimal.ZERO)
                .total(BigDecimal.ZERO)
                .paidAmount(BigDecimal.ZERO)
                .createdBy(currentUser.requireCurrentUser())
                .build();

        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal gstTotal = BigDecimal.ZERO;

        for (BillItemRequest ir : req.items()) {
            Variety v = varietyRepo.findById(ir.varietyId())
                    .orElseThrow(() -> ApiException.notFound("Variety"));
            BigDecimal qty = MoneyUtils.qty(ir.quantityKg());
            BigDecimal price = MoneyUtils.money(ir.pricePerKg());
            BigDecimal gstRate = ir.gstRate();
            BigDecimal lineSub = MoneyUtils.money(qty.multiply(price));
            BigDecimal lineGst = MoneyUtils.percent(lineSub, gstRate);
            BigDecimal lineTot = MoneyUtils.money(lineSub.add(lineGst));

            BillItem item = BillItem.builder()
                    .variety(v)
                    .quantityKg(qty)
                    .pricePerKg(price)
                    .gstRate(gstRate)
                    .lineSubtotal(lineSub)
                    .lineGst(lineGst)
                    .lineTotal(lineTot)
                    .build();
            bill.addItem(item);
            subtotal = subtotal.add(lineSub);
            gstTotal = gstTotal.add(lineGst);
        }

        BigDecimal total = MoneyUtils.money(subtotal.add(gstTotal));
        bill.setSubtotal(MoneyUtils.money(subtotal));
        bill.setGstAmount(MoneyUtils.money(gstTotal));
        bill.setTotal(total);

        BigDecimal paid = req.paymentMode() == PaymentMode.CREDIT
                ? BigDecimal.ZERO.setScale(2)
                : MoneyUtils.money(req.paidAmount() == null ? total : req.paidAmount());
        if (paid.compareTo(total) > 0) paid = total;
        bill.setPaidAmount(paid);

        // Save first to get id, then assign bill number
        billRepo.save(bill);
        bill.setBillNumber(generateBillNumber(bill.getBillDate()));

        // Update customer credit balance if there's an unpaid portion
        if (customer != null) {
            BigDecimal delta = total.subtract(paid);
            if (delta.signum() > 0) {
                customer.setCreditBalance(MoneyUtils.money(customer.getCreditBalance().add(delta)));
            }
        }

        return toDto(bill);
    }

    @Transactional(readOnly = true)
    public Page<BillResponse> search(LocalDate from, LocalDate to, Long customerId,
                                     PaymentMode mode, String q, Pageable pageable) {
        Specification<Bill> spec = (root, query, cb) -> {
            List<Predicate> ps = new ArrayList<>();
            if (from != null) ps.add(cb.greaterThanOrEqualTo(root.get("billDate"), from));
            if (to   != null) ps.add(cb.lessThanOrEqualTo(root.get("billDate"), to));
            if (customerId != null) ps.add(cb.equal(root.get("customer").get("id"), customerId));
            if (mode != null) ps.add(cb.equal(root.get("paymentMode"), mode));
            if (q != null && !q.isBlank()) {
                String like = "%" + q.toLowerCase().trim() + "%";
                ps.add(cb.or(
                        cb.like(cb.lower(root.get("billNumber")), like),
                        cb.like(cb.lower(root.get("customer").get("name")), like)
                ));
            }
            return cb.and(ps.toArray(new Predicate[0]));
        };
        Pageable eff = pageable.getSort().isSorted()
                ? pageable
                : PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(),
                        Sort.by(Sort.Direction.DESC, "billDate", "id"));
        return billRepo.findAll(spec, eff).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public BillResponse get(Long id) {
        return toDto(billRepo.findById(id).orElseThrow(() -> ApiException.notFound("Bill")));
    }

    @Transactional(readOnly = true)
    public Bill getEntity(Long id) {
        return billRepo.findById(id).orElseThrow(() -> ApiException.notFound("Bill"));
    }

    public BillResponse voidBill(Long id, String reason) {
        Bill b = billRepo.findById(id).orElseThrow(() -> ApiException.notFound("Bill"));
        if (b.getStatus() == BillStatus.VOID) throw ApiException.conflict("Bill already void");
        b.setStatus(BillStatus.VOID);
        b.setVoidReason(reason);
        // Reverse customer credit balance for unpaid portion
        Customer c = b.getCustomer();
        if (c != null) {
            BigDecimal unpaid = b.getTotal().subtract(b.getPaidAmount());
            if (unpaid.signum() > 0) {
                c.setCreditBalance(MoneyUtils.money(c.getCreditBalance().subtract(unpaid)));
            }
        }
        return toDto(b);
    }

    private String generateBillNumber(LocalDate date) {
        String prefix = "INV";
        try {
            var s = settingsRepo.getSingleton();
            if (s.getBillNumberPrefix() != null && !s.getBillNumberPrefix().isBlank()) {
                prefix = s.getBillNumberPrefix();
            }
        } catch (Exception ignored) {}
        long count = billRepo.countByBillDate(date);
        return String.format("%s-%s-%04d", prefix, date.toString(), count);
    }

    private BillResponse toDto(Bill b) {
        List<BillItemResponse> items = b.getItems().stream().map(i -> new BillItemResponse(
                i.getId(),
                i.getVariety().getId(),
                i.getVariety().getName(),
                i.getQuantityKg(),
                i.getPricePerKg(),
                i.getGstRate(),
                i.getLineSubtotal(),
                i.getLineGst(),
                i.getLineTotal()
        )).toList();
        Customer c = b.getCustomer();
        return new BillResponse(
                b.getId(),
                b.getBillNumber(),
                b.getBillDate(),
                c == null ? null : c.getId(),
                c == null ? "Walk-in" : c.getName(),
                c == null ? null : c.getPhone(),
                c == null ? null : c.getGstin(),
                c == null ? null : c.getAddress(),
                b.getSubtotal(),
                b.getGstAmount(),
                b.getTotal(),
                b.getPaidAmount(),
                b.getTotal().subtract(b.getPaidAmount()),
                b.getPaymentMode(),
                b.getStatus().name(),
                b.getCreatedBy() == null ? null : b.getCreatedBy().getName(),
                items
        );
    }
}
