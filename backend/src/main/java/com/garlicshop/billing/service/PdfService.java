package com.garlicshop.billing.service;

import com.garlicshop.billing.entity.Bill;
import com.garlicshop.billing.entity.BillItem;
import com.garlicshop.billing.entity.Settings;
import com.garlicshop.billing.repository.SettingsRepository;
import com.garlicshop.billing.util.NumberToWords;
import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.colors.DeviceRgb;
import com.itextpdf.kernel.geom.PageSize;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.borders.Border;
import com.itextpdf.layout.borders.SolidBorder;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.format.DateTimeFormatter;
import java.util.Objects;

@Service
public class PdfService {

    private static final DateTimeFormatter DF = DateTimeFormatter.ofPattern("dd-MMM-yyyy");
    private static final DeviceRgb HEADER_BG = new DeviceRgb(240, 240, 240);

    private final SettingsRepository settingsRepo;

    public PdfService(SettingsRepository settingsRepo) {
        this.settingsRepo = settingsRepo;
    }

    public byte[] generateInvoice(Bill bill) {
        Settings s = settingsRepo.getSingleton();
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PdfWriter writer = new PdfWriter(out);
            try (PdfDocument pdf = new PdfDocument(writer);
                 Document doc = new Document(pdf, PageSize.A5)) {
                doc.setMargins(24, 24, 24, 24);

                // Header — shop info
                doc.add(new Paragraph(s.getShopName())
                        .setFontSize(16).setBold().setTextAlignment(TextAlignment.CENTER).setMarginBottom(2));
                if (nonBlank(s.getAddress()))
                    doc.add(new Paragraph(s.getAddress())
                            .setFontSize(9).setTextAlignment(TextAlignment.CENTER).setMarginBottom(1));
                StringBuilder line2 = new StringBuilder();
                if (nonBlank(s.getPhone())) line2.append("Ph: ").append(s.getPhone());
                if (nonBlank(s.getGstin())) {
                    if (line2.length() > 0) line2.append("   ");
                    line2.append("GSTIN: ").append(s.getGstin());
                }
                if (line2.length() > 0)
                    doc.add(new Paragraph(line2.toString())
                            .setFontSize(9).setTextAlignment(TextAlignment.CENTER));

                doc.add(new Paragraph("TAX INVOICE")
                        .setFontSize(11).setBold().setTextAlignment(TextAlignment.CENTER)
                        .setMarginTop(6).setMarginBottom(6));

                // Bill meta + customer
                Table meta = new Table(UnitValue.createPercentArray(new float[]{1, 1})).useAllAvailableWidth();
                meta.setBorder(Border.NO_BORDER);
                Cell left = new Cell().setBorder(Border.NO_BORDER)
                        .add(new Paragraph("Bill No: " + bill.getBillNumber()).setFontSize(9).setBold())
                        .add(new Paragraph("Date: " + bill.getBillDate().format(DF)).setFontSize(9));
                if (bill.getCreatedBy() != null) {
                    left.add(new Paragraph("Cashier: " + bill.getCreatedBy().getName()).setFontSize(8));
                }
                Cell right = new Cell().setBorder(Border.NO_BORDER);
                if (bill.getCustomer() != null) {
                    right.add(new Paragraph("Bill To:").setFontSize(9).setBold());
                    right.add(new Paragraph(bill.getCustomer().getName()).setFontSize(9));
                    if (nonBlank(bill.getCustomer().getPhone()))
                        right.add(new Paragraph("Ph: " + bill.getCustomer().getPhone()).setFontSize(8));
                    if (nonBlank(bill.getCustomer().getGstin()))
                        right.add(new Paragraph("GSTIN: " + bill.getCustomer().getGstin()).setFontSize(8));
                    if (nonBlank(bill.getCustomer().getAddress()))
                        right.add(new Paragraph(bill.getCustomer().getAddress()).setFontSize(8));
                } else {
                    right.add(new Paragraph("Bill To: Walk-in Customer").setFontSize(9));
                }
                meta.addCell(left);
                meta.addCell(right);
                doc.add(meta);

                doc.add(new Paragraph(" ").setFontSize(4));

                // Items table
                Table items = new Table(UnitValue.createPercentArray(new float[]{3.6f, 1.4f, 1.6f, 1.0f, 1.8f}))
                        .useAllAvailableWidth();
                addHeader(items, "Variety");
                addHeader(items, "Qty (kg)");
                addHeader(items, "Rate/kg");
                addHeader(items, "GST%");
                addHeader(items, "Amount");
                for (BillItem it : bill.getItems()) {
                    items.addCell(cell(it.getVariety().getName()).setFontSize(9));
                    items.addCell(cellRight(it.getQuantityKg().stripTrailingZeros().toPlainString()));
                    items.addCell(cellRight(formatMoney(it.getPricePerKg())));
                    items.addCell(cellRight(it.getGstRate().stripTrailingZeros().toPlainString()));
                    items.addCell(cellRight(formatMoney(it.getLineTotal())));
                }
                doc.add(items);

                // Totals table
                Table totals = new Table(UnitValue.createPercentArray(new float[]{4, 2})).useAllAvailableWidth();
                totals.setBorder(Border.NO_BORDER);
                totals.setMarginTop(4);
                addTotalRow(totals, "Subtotal", formatMoney(bill.getSubtotal()));
                boolean interState = isInterState(s, bill);
                if (bill.getGstAmount().signum() > 0) {
                    if (interState) {
                        addTotalRow(totals, "IGST", formatMoney(bill.getGstAmount()));
                    } else {
                        BigDecimal half = bill.getGstAmount().divide(new BigDecimal("2"), 2, RoundingMode.HALF_UP);
                        addTotalRow(totals, "CGST", formatMoney(half));
                        addTotalRow(totals, "SGST", formatMoney(bill.getGstAmount().subtract(half)));
                    }
                }
                addTotalRow(totals, "TOTAL", "Rs. " + formatMoney(bill.getTotal()), true);
                doc.add(totals);

                // Amount in words
                doc.add(new Paragraph("Amount in Words: " + NumberToWords.rupeesInWords(bill.getTotal()))
                        .setFontSize(9).setItalic().setMarginTop(6));

                // Payment info
                Paragraph pay = new Paragraph("Payment: " + bill.getPaymentMode().name())
                        .setFontSize(9).setMarginTop(4);
                if (bill.getPaidAmount().compareTo(bill.getTotal()) < 0) {
                    pay.add("   |   Paid: Rs. " + formatMoney(bill.getPaidAmount()));
                    pay.add("   |   Balance: Rs. " + formatMoney(bill.getTotal().subtract(bill.getPaidAmount())));
                }
                doc.add(pay);

                // Signature area
                Table sig = new Table(UnitValue.createPercentArray(new float[]{1, 1})).useAllAvailableWidth();
                sig.setMarginTop(30);
                Cell sc1 = new Cell().setBorder(Border.NO_BORDER)
                        .add(new Paragraph("Customer Signature").setFontSize(8).setTextAlignment(TextAlignment.CENTER));
                Cell sc2 = new Cell().setBorder(Border.NO_BORDER)
                        .add(new Paragraph("For " + s.getShopName()).setFontSize(8).setTextAlignment(TextAlignment.CENTER));
                sig.addCell(sc1);
                sig.addCell(sc2);
                doc.add(sig);

                doc.add(new Paragraph("Thank you for your business!")
                        .setFontSize(8).setItalic().setTextAlignment(TextAlignment.CENTER).setMarginTop(8));
            }
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate invoice PDF: " + e.getMessage(), e);
        }
    }

    private boolean isInterState(Settings s, Bill b) {
        if (b.getCustomer() == null || !nonBlank(b.getCustomer().getGstin()) || !nonBlank(s.getStateCode())) {
            return false;
        }
        String custGstin = b.getCustomer().getGstin();
        if (custGstin.length() < 2) return false;
        return !Objects.equals(custGstin.substring(0, 2), s.getStateCode());
    }

    private static void addHeader(Table t, String text) {
        t.addHeaderCell(new Cell().add(new Paragraph(text).setFontSize(9).setBold())
                .setBackgroundColor(HEADER_BG));
    }

    private static Cell cell(String text) {
        return new Cell().add(new Paragraph(text == null ? "" : text).setFontSize(9));
    }

    private static Cell cellRight(String text) {
        return cell(text).setTextAlignment(TextAlignment.RIGHT);
    }

    private static void addTotalRow(Table t, String label, String value) {
        addTotalRow(t, label, value, false);
    }

    private static void addTotalRow(Table t, String label, String value, boolean bold) {
        Cell l = new Cell().add(new Paragraph(label).setFontSize(9))
                .setBorder(Border.NO_BORDER).setTextAlignment(TextAlignment.RIGHT);
        Cell v = new Cell().add(new Paragraph(value).setFontSize(9))
                .setBorder(Border.NO_BORDER).setTextAlignment(TextAlignment.RIGHT);
        if (bold) {
            l = new Cell().add(new Paragraph(label).setFontSize(10).setBold())
                    .setBorderTop(new SolidBorder(ColorConstants.BLACK, 0.5f))
                    .setBorderBottom(Border.NO_BORDER)
                    .setBorderLeft(Border.NO_BORDER)
                    .setBorderRight(Border.NO_BORDER)
                    .setTextAlignment(TextAlignment.RIGHT);
            v = new Cell().add(new Paragraph(value).setFontSize(10).setBold())
                    .setBorderTop(new SolidBorder(ColorConstants.BLACK, 0.5f))
                    .setBorderBottom(Border.NO_BORDER)
                    .setBorderLeft(Border.NO_BORDER)
                    .setBorderRight(Border.NO_BORDER)
                    .setTextAlignment(TextAlignment.RIGHT);
        }
        t.addCell(l);
        t.addCell(v);
    }

    private static String formatMoney(BigDecimal v) {
        return v == null ? "0.00" : v.setScale(2, RoundingMode.HALF_UP).toPlainString();
    }

    private static boolean nonBlank(String s) {
        return s != null && !s.isBlank();
    }
}
