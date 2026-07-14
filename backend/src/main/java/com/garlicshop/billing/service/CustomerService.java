package com.garlicshop.billing.service;

import com.garlicshop.billing.dto.CustomerDtos.*;
import com.garlicshop.billing.entity.Customer;
import com.garlicshop.billing.exception.ApiException;
import com.garlicshop.billing.repository.CustomerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class CustomerService {

    private final CustomerRepository repo;

    public CustomerService(CustomerRepository repo) {
        this.repo = repo;
    }

    @Transactional(readOnly = true)
    public List<CustomerResponse> list(String q) {
        List<Customer> items;
        if (q == null || q.isBlank()) {
            items = repo.findAll();
        } else {
            items = repo.findByNameContainingIgnoreCaseOrPhoneContainingOrderByNameAsc(q.trim(), q.trim());
        }
        return items.stream()
                .sorted((a, b) -> a.getName().compareToIgnoreCase(b.getName()))
                .map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public CustomerResponse get(Long id) {
        return toDto(repo.findById(id).orElseThrow(() -> ApiException.notFound("Customer")));
    }

    public CustomerResponse create(CustomerRequest req) {
        return toDto(repo.save(Customer.builder()
                .name(req.name().trim())
                .phone(req.phone())
                .gstin(req.gstin())
                .address(req.address())
                .creditBalance(BigDecimal.ZERO.setScale(2))
                .build()));
    }

    public CustomerResponse update(Long id, CustomerRequest req) {
        Customer c = repo.findById(id).orElseThrow(() -> ApiException.notFound("Customer"));
        c.setName(req.name().trim());
        c.setPhone(req.phone());
        c.setGstin(req.gstin());
        c.setAddress(req.address());
        return toDto(c);
    }

    public void delete(Long id) {
        Customer c = repo.findById(id).orElseThrow(() -> ApiException.notFound("Customer"));
        if (c.getCreditBalance().signum() != 0) {
            throw ApiException.conflict("Cannot delete customer with outstanding credit balance");
        }
        repo.delete(c);
    }

    private CustomerResponse toDto(Customer c) {
        return new CustomerResponse(c.getId(), c.getName(), c.getPhone(), c.getGstin(), c.getAddress(), c.getCreditBalance());
    }
}
