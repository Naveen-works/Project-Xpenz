package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class BudgetDto {
    private Long id;
    private BigDecimal amount;
    private Integer month;
    private Integer year;
    private CategoryDto category;
    private BigDecimal spent;       // computed field
    private BigDecimal remaining;   // computed field
    private Double percentUsed;     // computed field
}
