package com.garlicshop.billing.repository;

import com.garlicshop.billing.entity.Variety;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VarietyRepository extends JpaRepository<Variety, Long> {
    List<Variety> findByActiveTrueOrderByNameAsc();
    List<Variety> findByNameContainingIgnoreCaseOrderByNameAsc(String q);
}
