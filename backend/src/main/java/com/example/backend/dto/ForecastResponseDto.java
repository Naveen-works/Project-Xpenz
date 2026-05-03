package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.List;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class ForecastResponseDto {
    private BigDecimal forecastAmount;
    private String forecastNarrative;
    private List<String> anomalies;
    private List<InsightDto> recentInsights;
}
