package com.garlicshop.billing.controller;

import com.garlicshop.billing.dto.VarietyDtos.*;
import com.garlicshop.billing.service.VarietyService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/varieties")
public class VarietyController {

    private final VarietyService service;

    public VarietyController(VarietyService service) {
        this.service = service;
    }

    @GetMapping
    public List<VarietyResponse> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Boolean active) {
        return service.list(q, active);
    }

    @GetMapping("/{id}")
    public VarietyResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public VarietyResponse create(@Valid @RequestBody VarietyRequest req) {
        return service.create(req);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public VarietyResponse update(@PathVariable Long id, @Valid @RequestBody VarietyRequest req) {
        return service.update(id, req);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
