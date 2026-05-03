package com.example.backend.service.impl;

import com.example.backend.dto.DashboardSummaryDto;
import com.example.backend.model.entity.Expense;
import com.example.backend.model.entity.User;
import com.example.backend.repository.ExpenseRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;

    @Override
    public DashboardSummaryDto getSummary(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Expense> expenses = expenseRepository.findByUserIdOrderByDateDesc(user.getId());

        BigDecimal totalExpenses = expenses.stream()
                .map(Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Group by category
        Map<String, BigDecimal> byCategory = new HashMap<>();
        for (Expense e : expenses) {
            String catName = e.getCategory() != null ? e.getCategory().getName() : "Uncategorized";
            byCategory.put(catName, byCategory.getOrDefault(catName, BigDecimal.ZERO).add(e.getAmount()));
        }

        List<Map<String, Object>> expensesByCategory = byCategory.entrySet().stream().map(entry -> {
            Map<String, Object> map = new HashMap<>();
            map.put("name", entry.getKey());
            map.put("value", entry.getValue());
            return map;
        }).collect(Collectors.toList());

        List<Map<String, Object>> recentTransactions = expenses.stream()
                .limit(5)
                .map(e -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", e.getId());
                    map.put("amount", e.getAmount());
                    map.put("description", e.getDescription());
                    map.put("date", e.getDate());
                    map.put("category", e.getCategory() != null ? e.getCategory().getName() : "Uncategorized");
                    return map;
                }).collect(Collectors.toList());

        return DashboardSummaryDto.builder()
                .totalExpenses(totalExpenses)
                .budgetLimit(new BigDecimal("5000.00")) // Mocked for now
                .remainingBudget(new BigDecimal("5000.00").subtract(totalExpenses))
                .expensesByCategory(expensesByCategory)
                .recentTransactions(recentTransactions)
                .build();
    }
}
