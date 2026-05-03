package com.example.backend.service;

import com.example.backend.dto.ExpenseDto;

import java.util.List;

public interface ExpenseService {
    ExpenseDto createExpense(ExpenseDto expenseDto, String email);
    List<ExpenseDto> getAllExpenses(String email);
    ExpenseDto getExpenseById(Long id, String email);
    ExpenseDto updateExpense(Long id, ExpenseDto expenseDto, String email);
    void deleteExpense(Long id, String email);
}
