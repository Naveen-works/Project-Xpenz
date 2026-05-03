package com.example.backend.service.impl;

import com.example.backend.model.entity.Expense;
import com.example.backend.model.entity.User;
import com.example.backend.repository.ExpenseRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.service.ReportService;
import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.colors.DeviceRgb;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Month;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportServiceImpl implements ReportService {

    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;

    @Override
    public byte[] generatePdf(String email, int year) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        List<Expense> expenses = getExpensesForYear(user.getId(), year);

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            PdfWriter writer = new PdfWriter(baos);
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf);

            DeviceRgb brandColor = new DeviceRgb(79, 70, 229); // indigo-600
            DeviceRgb lightGray = new DeviceRgb(248, 249, 250);

            // Header
            document.add(new Paragraph("XPENZ")
                    .setFontColor(brandColor).setFontSize(28).setBold()
                    .setTextAlignment(TextAlignment.CENTER));
            document.add(new Paragraph("Financial Report — " + year)
                    .setFontSize(14).setTextAlignment(TextAlignment.CENTER)
                    .setFontColor(ColorConstants.GRAY));
            document.add(new Paragraph("Generated for: " + user.getName() + " <" + user.getEmail() + ">")
                    .setFontSize(10).setTextAlignment(TextAlignment.CENTER).setMarginBottom(20));

            // Summary
            BigDecimal total = expenses.stream().map(Expense::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
            document.add(new Paragraph("Total Spending: $" + total.setScale(2, java.math.RoundingMode.HALF_UP))
                    .setFontSize(16).setBold().setFontColor(brandColor).setMarginBottom(10));

            // Monthly breakdown table
            document.add(new Paragraph("Monthly Summary").setFontSize(13).setBold().setMarginTop(15));
            Table monthTable = new Table(UnitValue.createPercentArray(new float[]{50, 50})).useAllAvailableWidth();
            monthTable.addHeaderCell(styledHeaderCell("Month"));
            monthTable.addHeaderCell(styledHeaderCell("Total Spent"));

            Map<Integer, BigDecimal> byMonth = new TreeMap<>();
            for (int m = 1; m <= 12; m++) {
                final int month = m;
                BigDecimal sum = expenses.stream()
                        .filter(e -> e.getDate().getMonthValue() == month)
                        .map(Expense::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
                byMonth.put(m, sum);
            }
            byMonth.forEach((m, amt) -> {
                monthTable.addCell(new Cell().add(new Paragraph(Month.of(m).name())));
                monthTable.addCell(new Cell().add(new Paragraph("$" + amt.setScale(2, java.math.RoundingMode.HALF_UP))));
            });
            document.add(monthTable);

            // Category breakdown
            document.add(new Paragraph("Category Breakdown").setFontSize(13).setBold().setMarginTop(20));
            Map<String, BigDecimal> byCategory = new TreeMap<>();
            expenses.forEach(e -> {
                String cat = e.getCategory() != null ? e.getCategory().getName() : "Uncategorized";
                byCategory.merge(cat, e.getAmount(), BigDecimal::add);
            });
            Table catTable = new Table(UnitValue.createPercentArray(new float[]{60, 40})).useAllAvailableWidth();
            catTable.addHeaderCell(styledHeaderCell("Category"));
            catTable.addHeaderCell(styledHeaderCell("Amount"));
            byCategory.forEach((cat, amt) -> {
                catTable.addCell(new Cell().add(new Paragraph(cat)));
                catTable.addCell(new Cell().add(new Paragraph("$" + amt.setScale(2, java.math.RoundingMode.HALF_UP))));
            });
            document.add(catTable);

            // Transactions table
            document.add(new Paragraph("All Transactions").setFontSize(13).setBold().setMarginTop(20));
            Table txTable = new Table(UnitValue.createPercentArray(new float[]{20, 40, 20, 20})).useAllAvailableWidth();
            txTable.addHeaderCell(styledHeaderCell("Date"));
            txTable.addHeaderCell(styledHeaderCell("Description"));
            txTable.addHeaderCell(styledHeaderCell("Category"));
            txTable.addHeaderCell(styledHeaderCell("Amount"));
            expenses.stream().sorted(Comparator.comparing(Expense::getDate).reversed()).forEach(e -> {
                txTable.addCell(new Cell().add(new Paragraph(e.getDate().toString())).setFontSize(9));
                txTable.addCell(new Cell().add(new Paragraph(e.getDescription())).setFontSize(9));
                txTable.addCell(new Cell().add(new Paragraph(e.getCategory() != null ? e.getCategory().getName() : "-")).setFontSize(9));
                txTable.addCell(new Cell().add(new Paragraph("$" + e.getAmount().setScale(2, java.math.RoundingMode.HALF_UP))).setFontSize(9));
            });
            document.add(txTable);

            document.add(new Paragraph("\nGenerated by Xpenz • " + LocalDate.now())
                    .setFontSize(8).setFontColor(ColorConstants.GRAY).setTextAlignment(TextAlignment.CENTER).setMarginTop(20));

            document.close();
            return baos.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate PDF: " + e.getMessage());
        }
    }

    @Override
    public byte[] generateExcel(String email, int year) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        List<Expense> expenses = getExpensesForYear(user.getId(), year);

        try (XSSFWorkbook workbook = new XSSFWorkbook(); ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            CellStyle headerStyle = workbook.createCellStyle();
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.INDIGO.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            // Sheet 1: Monthly Summary
            Sheet monthSheet = workbook.createSheet("Monthly Summary");
            Row hRow = monthSheet.createRow(0);
            createCell(hRow, 0, "Month", headerStyle);
            createCell(hRow, 1, "Total Spent ($)", headerStyle);
            for (int m = 1; m <= 12; m++) {
                final int month = m;
                BigDecimal sum = expenses.stream()
                        .filter(e -> e.getDate().getMonthValue() == month)
                        .map(Expense::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
                Row r = monthSheet.createRow(m);
                createCell(r, 0, Month.of(m).name(), null);
                createCell(r, 1, sum.setScale(2, java.math.RoundingMode.HALF_UP).toString(), null);
            }

            // Sheet 2: Category Breakdown
            Sheet catSheet = workbook.createSheet("Category Breakdown");
            Row catHRow = catSheet.createRow(0);
            createCell(catHRow, 0, "Category", headerStyle);
            createCell(catHRow, 1, "Total Spent ($)", headerStyle);
            Map<String, BigDecimal> byCategory = new TreeMap<>();
            expenses.forEach(e -> {
                String cat = e.getCategory() != null ? e.getCategory().getName() : "Uncategorized";
                byCategory.merge(cat, e.getAmount(), BigDecimal::add);
            });
            int catRow = 1;
            for (Map.Entry<String, BigDecimal> entry : byCategory.entrySet()) {
                Row r = catSheet.createRow(catRow++);
                createCell(r, 0, entry.getKey(), null);
                createCell(r, 1, entry.getValue().setScale(2, java.math.RoundingMode.HALF_UP).toString(), null);
            }

            // Sheet 3: All Transactions
            Sheet txSheet = workbook.createSheet("Transactions");
            Row txHRow = txSheet.createRow(0);
            createCell(txHRow, 0, "Date", headerStyle);
            createCell(txHRow, 1, "Description", headerStyle);
            createCell(txHRow, 2, "Category", headerStyle);
            createCell(txHRow, 3, "Amount (USD)", headerStyle);
            createCell(txHRow, 4, "Currency", headerStyle);
            int txRow = 1;
            for (Expense e : expenses) {
                Row r = txSheet.createRow(txRow++);
                createCell(r, 0, e.getDate().toString(), null);
                createCell(r, 1, e.getDescription(), null);
                createCell(r, 2, e.getCategory() != null ? e.getCategory().getName() : "Uncategorized", null);
                createCell(r, 3, e.getAmount().setScale(2, java.math.RoundingMode.HALF_UP).toString(), null);
                createCell(r, 4, e.getCurrency() != null ? e.getCurrency() : "USD", null);
            }

            workbook.write(baos);
            return baos.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate Excel: " + e.getMessage());
        }
    }

    private Cell styledHeaderCell(String text) {
        return new Cell().add(new Paragraph(text).setBold())
                .setBackgroundColor(new DeviceRgb(79, 70, 229))
                .setFontColor(ColorConstants.WHITE);
    }

    private void createCell(Row row, int col, String value, CellStyle style) {
        org.apache.poi.ss.usermodel.Cell cell = row.createCell(col);
        cell.setCellValue(value);
        if (style != null) cell.setCellStyle(style);
    }

    private List<Expense> getExpensesForYear(Long userId, int year) {
        LocalDate start = LocalDate.of(year, 1, 1);
        LocalDate end = LocalDate.of(year, 12, 31);
        return expenseRepository.findByUserIdAndDateBetweenOrderByDateAsc(userId, start, end);
    }
}
