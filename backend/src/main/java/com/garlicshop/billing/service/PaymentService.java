package com.garlicshop.billing.service;

import com.garlicshop.billing.dto.PaymentDtos.*;
import com.garlicshop.billing.entity.*;
import com.garlicshop.billing.exception.ApiException;
import com.garlicshop.billing.repository.BillRepository;
import com.garlicshop.billing.repository.CustomerRepository;
import com.garlicshop.billing.repository.PaymentRepository;
import com.garlicshop.billing.util.MoneyUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional
public class PaymentService {

    private final PaymentRepository paymentRepo;
    private final BillRepository billRepo;
    private final CustomerRepository customerRepo;
    private final CurrentUserService currentUser;

    public PaymentService(PaymentRepository paymentRepo, BillRepository billRepo,
                          CustomerRepository customerRepo, CurrentUserService currentUser) {
        this.paymentRepo = paymentRepo;
        this.billRepo = billRepo;
        this.customerRepo = customerRepo;
        this.currentUser = currentUser;
    }

    /**
     * Records a credit repayment against the given customer. Uses FIFO allocation to their oldest
     * unpaid ACTIVE bills. If the amount exceeds outstanding, the remainder becomes an unallocated
     * payment (bill_id = null) and reduces credit_balance further (advance / prepayment).
     */
    public List<PaymentResponse> recordCustomerPayment(PaymentRequest req) {
        Customer customer = customerRepo.findById(req.customerId())
                .orElseThrow(() -> ApiException.notFound("Customer"));

        BigDecimal remaining = MoneyUtils.money(req.amount());
        List<Payment> saved = new ArrayList<>();

        List<Bill> unpaidBills = billRepo.findByCustomerIdAndStatusOrderByBillDateAscIdAsc(
                customer.getId(), BillStatus.ACTIVE);

        for (Bill b : unpaidBills) {
            if (remaining.signum() <= 0) break;
            BigDecimal due = b.getTotal().subtract(b.getPaidAmount());
            if (due.signum() <= 0) continue;
            BigDecimal apply = remaining.min(due);
            b.setPaidAmount(MoneyUtils.money(b.getPaidAmount().add(apply)));
            Payment p = Payment.builder()
                    .bill(b)
                    .customer(customer)
                    .amount(apply)
                    .mode(req.mode())
                    .referenceNo(req.referenceNo())
                    .paymentDate(req.paymentDate())
                    .createdBy(currentUser.requireCurrentUser())
                    .build();
            saved.add(paymentRepo.save(p));
            remaining = remaining.subtract(apply);
        }

        // Any leftover becomes advance
        if (remaining.signum() > 0) {
            Payment p = Payment.builder()
                    .bill(null)
                    .customer(customer)
                    .amount(remaining)
                    .mode(req.mode())
                    .referenceNo(req.referenceNo())
                    .paymentDate(req.paymentDate())
                    .createdBy(currentUser.requireCurrentUser())
                    .build();
            saved.add(paymentRepo.save(p));
        }

        // Update customer credit balance
        BigDecimal newBal = MoneyUtils.money(customer.getCreditBalance().subtract(req.amount()));
        customer.setCreditBalance(newBal);

        return saved.stream().map(this::toDto).toList();
    }

    private PaymentResponse toDto(Payment p) {
        return new PaymentResponse(
                p.getId(),
                p.getCustomer().getId(),
                p.getCustomer().getName(),
                p.getBill() == null ? null : p.getBill().getId(),
                p.getBill() == null ? null : p.getBill().getBillNumber(),
                p.getAmount(),
                p.getMode(),
                p.getReferenceNo(),
                p.getPaymentDate()
        );
    }
}
