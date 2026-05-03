package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class DashboardSummaryDto {
    private BigDecimal totalExpenses;
    private BigDecimal budgetLimit;
    private BigDecimal remainingBudget;
    private List<Map<String, Object>> expensesByCategory;
    private List<Map<String, Object>> recentTransactions;
}
