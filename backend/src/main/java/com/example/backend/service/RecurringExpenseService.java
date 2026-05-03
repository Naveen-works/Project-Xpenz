package com.example.backend.service;

import com.example.backend.dto.RecurringExpenseDto;
import java.util.List;

public interface RecurringExpenseService {
    List<RecurringExpenseDto> getAll(String email);
    RecurringExpenseDto create(RecurringExpenseDto dto, String email);
    RecurringExpenseDto update(Long id, RecurringExpenseDto dto, String email);
    void delete(Long id, String email);
    RecurringExpenseDto toggleActive(Long id, String email);
}
