package com.example.backend.repository;

import com.example.backend.model.entity.RecurringExpense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RecurringExpenseRepository extends JpaRepository<RecurringExpense, Long> {
    List<RecurringExpense> findByUserId(Long userId);
    List<RecurringExpense> findByUserIdAndActiveTrue(Long userId);
    List<RecurringExpense> findByDayOfMonthAndActiveTrue(Integer dayOfMonth);
}
