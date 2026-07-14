package com.garlicshop.billing.service;

import com.garlicshop.billing.dto.VarietyDtos.*;
import com.garlicshop.billing.entity.Variety;
import com.garlicshop.billing.exception.ApiException;
import com.garlicshop.billing.repository.VarietyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class VarietyService {

    private final VarietyRepository repo;

    public VarietyService(VarietyRepository repo) {
        this.repo = repo;
    }

    @Transactional(readOnly = true)
    public List<VarietyResponse> list(String q, Boolean onlyActive) {
        List<Variety> items = (q != null && !q.isBlank())
                ? repo.findByNameContainingIgnoreCaseOrderByNameAsc(q.trim())
                : repo.findAll();
        return items.stream()
                .filter(v -> onlyActive == null || !onlyActive || v.isActive())
                .sorted((a, b) -> a.getName().compareToIgnoreCase(b.getName()))
                .map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public VarietyResponse get(Long id) {
        return toDto(repo.findById(id).orElseThrow(() -> ApiException.notFound("Variety")));
    }

    public VarietyResponse create(VarietyRequest req) {
        Variety v = Variety.builder()
                .name(req.name().trim())
                .defaultGstRate(req.defaultGstRate())
                .active(req.active() == null ? true : req.active())
                .build();
        return toDto(repo.save(v));
    }

    public VarietyResponse update(Long id, VarietyRequest req) {
        Variety v = repo.findById(id).orElseThrow(() -> ApiException.notFound("Variety"));
        v.setName(req.name().trim());
        v.setDefaultGstRate(req.defaultGstRate());
        if (req.active() != null) v.setActive(req.active());
        return toDto(v);
    }

    public void delete(Long id) {
        Variety v = repo.findById(id).orElseThrow(() -> ApiException.notFound("Variety"));
        v.setActive(false);
    }

    private VarietyResponse toDto(Variety v) {
        return new VarietyResponse(v.getId(), v.getName(), v.getDefaultGstRate(), v.isActive());
    }
}
