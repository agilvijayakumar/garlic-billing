package com.garlicshop.billing.service;

import com.garlicshop.billing.dto.SettingsDtos.*;
import com.garlicshop.billing.entity.Settings;
import com.garlicshop.billing.repository.SettingsRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class SettingsService {

    private final SettingsRepository repo;

    public SettingsService(SettingsRepository repo) {
        this.repo = repo;
    }

    @Transactional(readOnly = true)
    public SettingsResponse get() {
        Settings s = repo.getSingleton();
        return new SettingsResponse(
                s.getShopName(), s.getAddress(), s.getGstin(), s.getPhone(),
                s.getLogoPath(), s.getDefaultGstRate(), s.getBillNumberPrefix(), s.getStateCode()
        );
    }

    public SettingsResponse update(SettingsRequest req) {
        Settings s = repo.getSingleton();
        s.setShopName(req.shopName());
        s.setAddress(req.address());
        s.setGstin(req.gstin());
        s.setPhone(req.phone());
        s.setDefaultGstRate(req.defaultGstRate());
        s.setBillNumberPrefix(req.billNumberPrefix());
        s.setStateCode(req.stateCode());
        return get();
    }
}
