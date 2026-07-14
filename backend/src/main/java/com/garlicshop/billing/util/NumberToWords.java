package com.garlicshop.billing.util;

import java.math.BigDecimal;
import java.math.RoundingMode;

/** Converts a rupee amount to Indian-English words (Lakh / Crore) for invoice printing. */
public final class NumberToWords {
    private static final String[] ONES = {
        "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
        "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen",
        "Sixteen", "Seventeen", "Eighteen", "Nineteen"
    };
    private static final String[] TENS = {
        "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"
    };

    private NumberToWords() {}

    public static String rupeesInWords(BigDecimal amount) {
        if (amount == null) return "Zero Rupees Only";
        BigDecimal rounded = amount.setScale(2, RoundingMode.HALF_UP);
        long rupees = rounded.longValue();
        int paise = rounded.subtract(BigDecimal.valueOf(rupees))
                          .multiply(BigDecimal.valueOf(100))
                          .setScale(0, RoundingMode.HALF_UP)
                          .intValue();

        StringBuilder sb = new StringBuilder();
        if (rupees == 0) sb.append("Zero");
        else sb.append(indianWords(rupees));
        sb.append(" Rupees");
        if (paise > 0) {
            sb.append(" and ").append(twoDigitWords(paise)).append(" Paise");
        }
        sb.append(" Only");
        return sb.toString();
    }

    private static String indianWords(long n) {
        if (n < 0) return "Minus " + indianWords(-n);
        StringBuilder sb = new StringBuilder();
        long crore = n / 10000000;
        n = n % 10000000;
        if (crore > 0) sb.append(indianWords(crore)).append(" Crore ");
        long lakh = n / 100000;
        n = n % 100000;
        if (lakh > 0) sb.append(indianWords(lakh)).append(" Lakh ");
        long thousand = n / 1000;
        n = n % 1000;
        if (thousand > 0) sb.append(indianWords(thousand)).append(" Thousand ");
        long hundred = n / 100;
        n = n % 100;
        if (hundred > 0) sb.append(ONES[(int) hundred]).append(" Hundred ");
        if (n > 0) {
            if (sb.length() > 0) sb.append("and ");
            sb.append(twoDigitWords((int) n));
        }
        return sb.toString().trim();
    }

    private static String twoDigitWords(int n) {
        if (n < 20) return ONES[n];
        int t = n / 10;
        int o = n % 10;
        return TENS[t] + (o == 0 ? "" : " " + ONES[o]);
    }
}
