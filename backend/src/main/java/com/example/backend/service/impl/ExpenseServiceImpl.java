package com.example.backend.service.impl;

import com.example.backend.dto.CategoryDto;
import com.example.backend.dto.ExpenseDto;
import com.example.backend.model.entity.Category;
import com.example.backend.model.entity.Expense;
import com.example.backend.model.entity.User;
import com.example.backend.repository.CategoryRepository;
import com.example.backend.repository.ExpenseRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.service.CurrencyService;
import com.example.backend.service.ExpenseService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExpenseServiceImpl implements ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final CurrencyService currencyService;

    @Override
    public ExpenseDto createExpense(ExpenseDto expenseDto, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Category category = null;
        if (expenseDto.getCategory() != null && expenseDto.getCategory().getId() != null) {
            category = categoryRepository.findById(expenseDto.getCategory().getId()).orElse(null);
        }

        String currency = expenseDto.getCurrency() != null ? expenseDto.getCurrency().toUpperCase() : "USD";
        BigDecimal originalAmount = expenseDto.getAmount();
        BigDecimal convertedAmount = originalAmount;
        BigDecimal exchangeRate = BigDecimal.ONE;

        if (!currency.equals("USD")) {
            exchangeRate = currencyService.getRate(currency, "USD");
            convertedAmount = originalAmount.multiply(exchangeRate).setScale(2, java.math.RoundingMode.HALF_UP);
        }

        Expense expense = Expense.builder()
                .amount(convertedAmount)
                .originalAmount(originalAmount)
                .currency(currency)
                .exchangeRate(exchangeRate)
                .description(expenseDto.getDescription())
                .date(expenseDto.getDate())
                .user(user)
                .category(category)
                .build();

        return mapToDto(expenseRepository.save(expense));
    }


    @Override
    public List<ExpenseDto> getAllExpenses(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return expenseRepository.findByUserIdOrderByDateDesc(user.getId())
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public ExpenseDto getExpenseById(Long id, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Expense not found"));

        if (!expense.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Not authorized to access this expense");
        }

        return mapToDto(expense);
    }

    @Override
    public ExpenseDto updateExpense(Long id, ExpenseDto expenseDto, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Expense not found"));

        if (!expense.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Not authorized to update this expense");
        }

        Category category = null;
        if (expenseDto.getCategory() != null && expenseDto.getCategory().getId() != null) {
            category = categoryRepository.findById(expenseDto.getCategory().getId())
                    .orElse(null);
        }

        expense.setAmount(expenseDto.getAmount());
        expense.setDescription(expenseDto.getDescription());
        expense.setDate(expenseDto.getDate());
        expense.setCategory(category);

        Expense updatedExpense = expenseRepository.save(expense);
        return mapToDto(updatedExpense);
    }

    @Override
    public void deleteExpense(Long id, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Expense not found"));

        if (!expense.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Not authorized to delete this expense");
        }

        expenseRepository.delete(expense);
    }

    private ExpenseDto mapToDto(Expense expense) {
        CategoryDto categoryDto = null;
        if (expense.getCategory() != null) {
            categoryDto = CategoryDto.builder()
                    .id(expense.getCategory().getId())
                    .name(expense.getCategory().getName())
                    .icon(expense.getCategory().getIcon())
                    .color(expense.getCategory().getColor())
                    .build();
        }

        return ExpenseDto.builder()
                .id(expense.getId())
                .amount(expense.getAmount())
                .originalAmount(expense.getOriginalAmount())
                .currency(expense.getCurrency() != null ? expense.getCurrency() : "USD")
                .exchangeRate(expense.getExchangeRate())
                .description(expense.getDescription())
                .date(expense.getDate())
                .category(categoryDto)
                .build();
    }
}
