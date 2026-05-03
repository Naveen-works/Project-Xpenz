package com.example.backend.service;

import com.example.backend.dto.ForecastResponseDto;
import com.example.backend.dto.InsightDto;
import java.util.List;

public interface InsightService {
    ForecastResponseDto generateInsights(String email);
    List<InsightDto> getInsights(String email);
}
