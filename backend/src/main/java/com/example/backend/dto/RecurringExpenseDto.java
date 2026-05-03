package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class RecurringExpenseDto {
    private Long id;
    private String description;
    private BigDecimal amount;
    private String currency;
    private Integer dayOfMonth;
    private Boolean active;
    private CategoryDto category;
}
