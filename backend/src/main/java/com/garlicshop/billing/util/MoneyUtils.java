package com.garlicshop.billing.util;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class MoneyUtils {
    public static final int MONEY_SCALE = 2;
    public static final int QTY_SCALE = 3;
    public static final RoundingMode ROUNDING = RoundingMode.HALF_UP;

    private MoneyUtils() {}

    public static BigDecimal money(BigDecimal value) {
        return value == null ? BigDecimal.ZERO.setScale(MONEY_SCALE) : value.setScale(MONEY_SCALE, ROUNDING);
    }

    public static BigDecimal qty(BigDecimal value) {
        return value == null ? BigDecimal.ZERO.setScale(QTY_SCALE) : value.setScale(QTY_SCALE, ROUNDING);
    }

    public static BigDecimal percent(BigDecimal amount, BigDecimal ratePercent) {
        if (amount == null || ratePercent == null) return BigDecimal.ZERO.setScale(MONEY_SCALE);
        return money(amount.multiply(ratePercent).divide(new BigDecimal("100"), MONEY_SCALE + 4, ROUNDING));
    }
}
