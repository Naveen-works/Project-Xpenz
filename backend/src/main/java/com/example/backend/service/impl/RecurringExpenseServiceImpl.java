package com.example.backend.service.impl;

import com.example.backend.dto.CategoryDto;
import com.example.backend.dto.RecurringExpenseDto;
import com.example.backend.model.entity.Category;
import com.example.backend.model.entity.Expense;
import com.example.backend.model.entity.RecurringExpense;
import com.example.backend.model.entity.User;
import com.example.backend.repository.CategoryRepository;
import com.example.backend.repository.ExpenseRepository;
import com.example.backend.repository.RecurringExpenseRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.service.RecurringExpenseService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class RecurringExpenseServiceImpl implements RecurringExpenseService {

    private final RecurringExpenseRepository recurringRepo;
    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;

    @Override
    public List<RecurringExpenseDto> getAll(String email) {
        User user = getUser(email);
        return recurringRepo.findByUserIdAndActiveTrue(user.getId())
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    public RecurringExpenseDto create(RecurringExpenseDto dto, String email) {
        User user = getUser(email);
        Category category = dto.getCategory() != null && dto.getCategory().getId() != null
                ? categoryRepository.findById(dto.getCategory().getId()).orElse(null) : null;
        RecurringExpense rec = RecurringExpense.builder()
                .description(dto.getDescription())
                .amount(dto.getAmount())
                .currency(dto.getCurrency() != null ? dto.getCurrency() : "USD")
                .dayOfMonth(dto.getDayOfMonth())
                .active(true)
                .user(user)
                .category(category)
                .build();
        return toDto(recurringRepo.save(rec));
    }

    @Override
    public RecurringExpenseDto update(Long id, RecurringExpenseDto dto, String email) {
        User user = getUser(email);
        RecurringExpense rec = recurringRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Recurring expense not found"));
        if (!rec.getUser().getId().equals(user.getId())) throw new RuntimeException("Not authorized");
        rec.setDescription(dto.getDescription());
        rec.setAmount(dto.getAmount());
        rec.setDayOfMonth(dto.getDayOfMonth());
        return toDto(recurringRepo.save(rec));
    }

    @Override
    public void delete(Long id, String email) {
        User user = getUser(email);
        RecurringExpense rec = recurringRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Recurring expense not found"));
        if (!rec.getUser().getId().equals(user.getId())) throw new RuntimeException("Not authorized");
        recurringRepo.delete(rec);
    }

    @Override
    public RecurringExpenseDto toggleActive(Long id, String email) {
        User user = getUser(email);
        RecurringExpense rec = recurringRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Recurring expense not found"));
        if (!rec.getUser().getId().equals(user.getId())) throw new RuntimeException("Not authorized");
        rec.setActive(!rec.getActive());
        return toDto(recurringRepo.save(rec));
    }

    // CRON job: runs every day at 1 AM. Fires for any recurring expense due today.
    @Scheduled(cron = "0 0 1 * * *")
    public void processRecurringExpenses() {
        int today = LocalDate.now().getDayOfMonth();
        List<RecurringExpense> due = recurringRepo.findByDayOfMonthAndActiveTrue(today);
        log.info("RecurringScheduler: processing {} recurring expenses for day {}", due.size(), today);
        for (RecurringExpense rec : due) {
            Expense expense = Expense.builder()
                    .amount(rec.getAmount())
                    .originalAmount(rec.getAmount())
                    .currency(rec.getCurrency() != null ? rec.getCurrency() : "USD")
                    .description(rec.getDescription() + " (Auto-Recurring)")
                    .date(LocalDate.now())
                    .user(rec.getUser())
                    .category(rec.getCategory())
                    .build();
            expenseRepository.save(expense);
            log.info("Auto-logged recurring expense '{}' for user {}", rec.getDescription(), rec.getUser().getEmail());
        }
    }

    private RecurringExpenseDto toDto(RecurringExpense r) {
        CategoryDto catDto = r.getCategory() != null
                ? CategoryDto.builder().id(r.getCategory().getId()).name(r.getCategory().getName())
                    .icon(r.getCategory().getIcon()).color(r.getCategory().getColor()).build() : null;
        return RecurringExpenseDto.builder()
                .id(r.getId()).description(r.getDescription()).amount(r.getAmount())
                .currency(r.getCurrency()).dayOfMonth(r.getDayOfMonth()).active(r.getActive())
                .category(catDto).build();
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
    }
}
