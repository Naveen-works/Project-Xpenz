package com.example.backend.Controller;

import com.example.backend.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/download")
    public ResponseEntity<byte[]> download(
            @RequestParam(defaultValue = "0") int year,
            @RequestParam(defaultValue = "pdf") String format,
            Authentication auth) {

        if (year == 0) year = LocalDate.now().getYear();
        String email = auth.getName();

        if ("excel".equalsIgnoreCase(format)) {
            byte[] data = reportService.generateExcel(email, year);
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=xpenz-report-" + year + ".xlsx")
                    .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                    .body(data);
        } else {
            byte[] data = reportService.generatePdf(email, year);
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=xpenz-report-" + year + ".pdf")
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(data);
        }
    }
}
