package com.example.backend.Controller;

import com.example.backend.dto.BudgetDto;
import com.example.backend.service.BudgetService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/budgets")
@RequiredArgsConstructor
public class BudgetController {

    private final BudgetService budgetService;

    @GetMapping
    public ResponseEntity<List<BudgetDto>> getBudgets(
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            Authentication auth) {
        if (month == null) month = LocalDate.now().getMonthValue();
        if (year == null) year = LocalDate.now().getYear();
        return ResponseEntity.ok(budgetService.getBudgets(auth.getName(), month, year));
    }

    @PostMapping
    public ResponseEntity<BudgetDto> create(@RequestBody BudgetDto dto, Authentication auth) {
        return new ResponseEntity<>(budgetService.createBudget(dto, auth.getName()), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<BudgetDto> update(@PathVariable Long id,
                                             @RequestBody BudgetDto dto,
                                             Authentication auth) {
        return ResponseEntity.ok(budgetService.updateBudget(id, dto, auth.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication auth) {
        budgetService.deleteBudget(id, auth.getName());
        return ResponseEntity.noContent().build();
    }
}
