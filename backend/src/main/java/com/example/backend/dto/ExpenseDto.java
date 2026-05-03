package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ExpenseDto {
    private Long id;
    private BigDecimal amount;         // USD-converted base amount
    private BigDecimal originalAmount; // As entered by user
    private String currency;           // ISO 4217 e.g. "EUR"
    private BigDecimal exchangeRate;
    private String description;
    private LocalDate date;
    private CategoryDto category;
}

