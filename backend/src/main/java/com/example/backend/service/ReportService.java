package com.example.backend.service;

public interface ReportService {
    byte[] generatePdf(String email, int year);
    byte[] generateExcel(String email, int year);
}
