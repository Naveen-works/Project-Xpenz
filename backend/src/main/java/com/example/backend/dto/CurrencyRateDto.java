package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.Map;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class CurrencyRateDto {
    private String baseCurrency;
    private Map<String, BigDecimal> rates;
}
