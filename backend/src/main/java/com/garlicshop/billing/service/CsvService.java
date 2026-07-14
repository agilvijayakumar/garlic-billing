package com.garlicshop.billing.service;

import com.garlicshop.billing.dto.ReportDtos.*;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CsvService {

    public String salesToCsv(SalesReport r) {
        StringBuilder sb = new StringBuilder();
        sb.append("Sales Report,").append(r.from()).append(" to ").append(r.to()).append("\n");
        sb.append("Total Revenue,").append(r.totalRevenue()).append("\n\n");
        sb.append("By Variety\nVariety,Quantity (kg),Revenue\n");
        for (VarietySalesRow v : r.byVariety()) {
            sb.append(csv(v.varietyName())).append(',').append(v.quantityKg()).append(',').append(v.revenue()).append('\n');
        }
        sb.append("\nBy Day\nDate,Total\n");
        for (DailyRow d : r.byDay()) sb.append(d.day()).append(',').append(d.total()).append('\n');
        sb.append("\nBy Payment Mode\nMode,Total\n");
        for (ModeRow m : r.byMode()) sb.append(m.mode()).append(',').append(m.total()).append('\n');
        return sb.toString();
    }

    public String stockToCsv(StockReport r) {
        StringBuilder sb = new StringBuilder();
        sb.append("Stock Report,").append(r.from()).append(" to ").append(r.to()).append("\n");
        sb.append("Variety,Opening,Incoming,Sold,Closing\n");
        for (StockRow s : r.rows()) {
            sb.append(csv(s.varietyName())).append(',')
              .append(s.opening()).append(',').append(s.incoming()).append(',')
              .append(s.sold()).append(',').append(s.closing()).append('\n');
        }
        return sb.toString();
    }

    public String profitToCsv(ProfitReport r) {
        StringBuilder sb = new StringBuilder();
        sb.append("Profit Report,").append(r.from()).append(" to ").append(r.to()).append("\n");
        sb.append("Total Revenue,").append(r.totalRevenue()).append("\n");
        sb.append("Total COGS,").append(r.totalCogs()).append("\n");
        sb.append("Gross Profit,").append(r.grossProfit()).append("\n");
        sb.append("Margin %,").append(r.marginPercent()).append("\n\n");
        sb.append("Variety,Quantity (kg),Revenue,COGS,Profit\n");
        for (ProfitRow p : r.byVariety()) {
            sb.append(csv(p.varietyName())).append(',')
              .append(p.quantityKg()).append(',').append(p.revenue()).append(',')
              .append(p.cogs()).append(',').append(p.profit()).append('\n');
        }
        return sb.toString();
    }

    private static String csv(String v) {
        if (v == null) return "";
        if (v.contains(",") || v.contains("\"") || v.contains("\n")) {
            return "\"" + v.replace("\"", "\"\"") + "\"";
        }
        return v;
    }
}
