package com.example.backend.service.impl;

import com.example.backend.dto.BudgetDto;
import com.example.backend.dto.CategoryDto;
import com.example.backend.model.entity.Budget;
import com.example.backend.model.entity.Category;
import com.example.backend.model.entity.Expense;
import com.example.backend.model.entity.User;
import com.example.backend.repository.BudgetRepository;
import com.example.backend.repository.CategoryRepository;
import com.example.backend.repository.ExpenseRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.service.BudgetService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BudgetServiceImpl implements BudgetService {

    private final BudgetRepository budgetRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ExpenseRepository expenseRepository;

    @Override
    public List<BudgetDto> getBudgets(String email, int month, int year) {
        User user = getUser(email);
        List<Budget> budgets = budgetRepository.findByUserIdAndMonthAndYear(user.getId(), month, year);
        return budgets.stream().map(b -> {
            BigDecimal spent = computeSpent(user.getId(), b.getCategory(), month, year);
            BigDecimal amount = b.getAmount();
            BigDecimal remaining = amount.subtract(spent);
            double pct = amount.compareTo(BigDecimal.ZERO) == 0 ? 0 :
                    spent.multiply(BigDecimal.valueOf(100)).divide(amount, 2, java.math.RoundingMode.HALF_UP).doubleValue();
            return BudgetDto.builder()
                    .id(b.getId())
                    .amount(amount)
                    .month(b.getMonth())
                    .year(b.getYear())
                    .category(b.getCategory() != null ? mapCategory(b.getCategory()) : null)
                    .spent(spent)
                    .remaining(remaining)
                    .percentUsed(pct)
                    .build();
        }).collect(Collectors.toList());
    }

    @Override
    public BudgetDto createBudget(BudgetDto dto, String email) {
        User user = getUser(email);
        Category category = null;
        if (dto.getCategory() != null && dto.getCategory().getId() != null) {
            category = categoryRepository.findById(dto.getCategory().getId()).orElse(null);
        }
        Budget budget = Budget.builder()
                .amount(dto.getAmount())
                .month(dto.getMonth())
                .year(dto.getYear())
                .user(user)
                .category(category)
                .build();
        Budget saved = budgetRepository.save(budget);
        return getBudgetDtoWithSpending(saved, user.getId());
    }

    @Override
    public BudgetDto updateBudget(Long id, BudgetDto dto, String email) {
        User user = getUser(email);
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Budget not found"));
        if (!budget.getUser().getId().equals(user.getId()))
            throw new RuntimeException("Not authorized");
        budget.setAmount(dto.getAmount());
        Budget saved = budgetRepository.save(budget);
        return getBudgetDtoWithSpending(saved, user.getId());
    }

    @Override
    public void deleteBudget(Long id, String email) {
        User user = getUser(email);
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Budget not found"));
        if (!budget.getUser().getId().equals(user.getId()))
            throw new RuntimeException("Not authorized");
        budgetRepository.delete(budget);
    }

    private BudgetDto getBudgetDtoWithSpending(Budget b, Long userId) {
        BigDecimal spent = computeSpent(userId, b.getCategory(), b.getMonth(), b.getYear());
        BigDecimal remaining = b.getAmount().subtract(spent);
        double pct = b.getAmount().compareTo(BigDecimal.ZERO) == 0 ? 0 :
                spent.multiply(BigDecimal.valueOf(100)).divide(b.getAmount(), 2, java.math.RoundingMode.HALF_UP).doubleValue();
        return BudgetDto.builder()
                .id(b.getId()).amount(b.getAmount()).month(b.getMonth()).year(b.getYear())
                .category(b.getCategory() != null ? mapCategory(b.getCategory()) : null)
                .spent(spent).remaining(remaining).percentUsed(pct).build();
    }

    private BigDecimal computeSpent(Long userId, Category category, int month, int year) {
        List<Expense> expenses = expenseRepository.findByUserIdAndMonthAndYear(userId, month, year);
        return expenses.stream()
                .filter(e -> category == null || (e.getCategory() != null && e.getCategory().getId().equals(category.getId())))
                .map(Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private CategoryDto mapCategory(Category c) {
        return CategoryDto.builder().id(c.getId()).name(c.getName()).icon(c.getIcon()).color(c.getColor()).build();
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
    }
}
