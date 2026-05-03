package com.example.backend.service.impl;

import com.example.backend.dto.UserScoreDto;
import com.example.backend.model.entity.Budget;
import com.example.backend.model.entity.Expense;
import com.example.backend.model.entity.User;
import com.example.backend.model.entity.UserScore;
import com.example.backend.repository.BudgetRepository;
import com.example.backend.repository.ExpenseRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.repository.UserScoreRepository;
import com.example.backend.service.ScoreService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ScoreServiceImpl implements ScoreService {

    private final UserScoreRepository userScoreRepository;
    private final ExpenseRepository expenseRepository;
    private final BudgetRepository budgetRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    @Override
    public UserScoreDto getCurrentScore(String email) {
        User user = getUser(email);
        LocalDate now = LocalDate.now();
        return calculateAndSave(email, now.getMonthValue(), now.getYear());
    }

    @Override
    public List<UserScoreDto> getScoreHistory(String email) {
        User user = getUser(email);
        return userScoreRepository.findByUserIdOrderByYearDescMonthDesc(user.getId())
                .stream().limit(12).map(this::toDto).collect(Collectors.toList());
    }

    @Override
    public UserScoreDto calculateAndSave(String email, int month, int year) {
        User user = getUser(email);

        List<Expense> expenses = expenseRepository.findByUserIdAndMonthAndYear(user.getId(), month, year);
        BigDecimal totalSpent = expenses.stream().map(Expense::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);

        // --- Budget Adherence Score (40 pts) ---
        List<Budget> budgets = budgetRepository.findByUserIdAndMonthAndYear(user.getId(), month, year);
        BigDecimal totalBudget = budgets.stream()
                .filter(b -> b.getCategory() == null)
                .map(Budget::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        if (totalBudget.compareTo(BigDecimal.ZERO) == 0) {
            totalBudget = budgets.stream()
                    .filter(b -> b.getCategory() != null)
                    .map(Budget::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
        }

        int budgetScore = 40;
        if (totalBudget.compareTo(BigDecimal.ZERO) > 0) {
            double ratio = totalSpent.divide(totalBudget, 4, RoundingMode.HALF_UP).doubleValue();
            if (ratio <= 1.0) budgetScore = 40;
            else if (ratio <= 1.1) budgetScore = 30;
            else if (ratio <= 1.25) budgetScore = 20;
            else if (ratio <= 1.5) budgetScore = 10;
            else budgetScore = 0;
        }

        // --- Spending Consistency Score (30 pts) ---
        LocalDate prevMonth = LocalDate.of(year, month, 1).minusMonths(1);
        List<Expense> prevExpenses = expenseRepository.findByUserIdAndMonthAndYear(
                user.getId(), prevMonth.getMonthValue(), prevMonth.getYear());
        BigDecimal prevTotal = prevExpenses.stream().map(Expense::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);

        int consistencyScore = 30;
        if (prevTotal.compareTo(BigDecimal.ZERO) > 0) {
            double change = Math.abs(totalSpent.subtract(prevTotal).divide(prevTotal, 4, RoundingMode.HALF_UP).doubleValue());
            if (change <= 0.1) consistencyScore = 30;
            else if (change <= 0.2) consistencyScore = 22;
            else if (change <= 0.3) consistencyScore = 15;
            else if (change <= 0.5) consistencyScore = 8;
            else consistencyScore = 0;
        }

        // --- Category Budget Score (30 pts) ---
        int categoryScore = 30;
        List<Budget> catBudgets = budgets.stream().filter(b -> b.getCategory() != null).collect(Collectors.toList());
        if (!catBudgets.isEmpty()) {
            long withinBudget = catBudgets.stream().filter(b -> {
                BigDecimal spent = expenses.stream()
                        .filter(e -> e.getCategory() != null && e.getCategory().getId().equals(b.getCategory().getId()))
                        .map(Expense::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
                return spent.compareTo(b.getAmount()) <= 0;
            }).count();
            categoryScore = (int) Math.round(30.0 * withinBudget / catBudgets.size());
        }

        int total = budgetScore + consistencyScore + categoryScore;

        // --- Badges ---
        List<String> badges = new ArrayList<>();
        if (!expenses.isEmpty()) badges.add("First Expense");
        if (total >= 90) badges.add("Budget Master 🏆");
        if (total >= 80) badges.add("Consistent Saver 💰");
        if (budgetScore == 40) badges.add("Within Budget ✅");

        // Check 3-month streak
        List<UserScore> history = userScoreRepository.findByUserIdOrderByYearDescMonthDesc(user.getId());
        if (history.size() >= 2) {
            boolean streak = history.stream().limit(2).allMatch(s -> s.getBudgetScore() != null && s.getBudgetScore() == 40);
            if (streak && budgetScore == 40) badges.add("3-Month Streak 🔥");
        }

        String badgesJson;
        try { badgesJson = objectMapper.writeValueAsString(badges); }
        catch (Exception e) { badgesJson = "[]"; }

        Optional<UserScore> existing = userScoreRepository.findFirstByUserIdAndMonthAndYearOrderByCalculatedAtDesc(user.getId(), month, year);
        UserScore scoreEntity = existing.orElse(UserScore.builder().user(user).month(month).year(year).build());
        scoreEntity.setScore(total);
        scoreEntity.setBudgetScore(budgetScore);
        scoreEntity.setConsistencyScore(consistencyScore);
        scoreEntity.setCategoryScore(categoryScore);
        scoreEntity.setBadges(badgesJson);
        scoreEntity.setCalculatedAt(LocalDateTime.now());
        userScoreRepository.save(scoreEntity);

        return toDto(scoreEntity);
    }

    private String toGrade(int score) {
        if (score >= 90) return "A";
        if (score >= 70) return "B";
        if (score >= 50) return "C";
        if (score >= 30) return "D";
        return "F";
    }

    private UserScoreDto toDto(UserScore s) {
        List<String> badges = new ArrayList<>();
        try {
            if (s.getBadges() != null)
                badges = Arrays.asList(objectMapper.readValue(s.getBadges(), String[].class));
        } catch (Exception ignored) {}
        return UserScoreDto.builder()
                .score(s.getScore()).grade(toGrade(s.getScore()))
                .budgetScore(s.getBudgetScore()).consistencyScore(s.getConsistencyScore())
                .categoryScore(s.getCategoryScore()).badges(badges)
                .month(s.getMonth()).year(s.getYear()).build();
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
    }
}
