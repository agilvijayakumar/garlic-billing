package com.garlicshop.billing.repository;

import com.garlicshop.billing.entity.Settings;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SettingsRepository extends JpaRepository<Settings, Long> {
    default Settings getSingleton() {
        return findById(1L).orElseThrow(() -> new IllegalStateException("Settings row missing"));
    }
}
