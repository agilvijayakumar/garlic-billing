package com.garlicshop.billing.service;

import com.garlicshop.billing.dto.SupplierDtos.*;
import com.garlicshop.billing.entity.Supplier;
import com.garlicshop.billing.exception.ApiException;
import com.garlicshop.billing.repository.SupplierRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class SupplierService {

    private final SupplierRepository repo;

    public SupplierService(SupplierRepository repo) {
        this.repo = repo;
    }

    @Transactional(readOnly = true)
    public List<SupplierResponse> list(String q) {
        List<Supplier> items = (q != null && !q.isBlank())
                ? repo.findByNameContainingIgnoreCaseOrderByNameAsc(q.trim())
                : repo.findAll();
        return items.stream()
                .sorted((a, b) -> a.getName().compareToIgnoreCase(b.getName()))
                .map(this::toDto).toList();
    }

    public SupplierResponse create(SupplierRequest req) {
        return toDto(repo.save(Supplier.builder()
                .name(req.name().trim())
                .phone(req.phone())
                .address(req.address())
                .gstin(req.gstin())
                .build()));
    }

    public SupplierResponse update(Long id, SupplierRequest req) {
        Supplier s = repo.findById(id).orElseThrow(() -> ApiException.notFound("Supplier"));
        s.setName(req.name().trim());
        s.setPhone(req.phone());
        s.setAddress(req.address());
        s.setGstin(req.gstin());
        return toDto(s);
    }

    public void delete(Long id) {
        if (!repo.existsById(id)) throw ApiException.notFound("Supplier");
        repo.deleteById(id);
    }

    private SupplierResponse toDto(Supplier s) {
        return new SupplierResponse(s.getId(), s.getName(), s.getPhone(), s.getAddress(), s.getGstin());
    }
}
