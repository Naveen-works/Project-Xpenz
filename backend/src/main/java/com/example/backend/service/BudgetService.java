package com.example.backend.service;

import com.example.backend.dto.BudgetDto;
import java.util.List;

public interface BudgetService {
    List<BudgetDto> getBudgets(String email, int month, int year);
    BudgetDto createBudget(BudgetDto dto, String email);
    BudgetDto updateBudget(Long id, BudgetDto dto, String email);
    void deleteBudget(Long id, String email);
}
