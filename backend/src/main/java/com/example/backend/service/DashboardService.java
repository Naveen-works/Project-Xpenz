package com.example.backend.service;

import com.example.backend.dto.DashboardSummaryDto;

public interface DashboardService {
    DashboardSummaryDto getSummary(String email);
}
