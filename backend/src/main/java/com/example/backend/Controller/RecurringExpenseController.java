package com.example.backend.Controller;

import com.example.backend.dto.RecurringExpenseDto;
import com.example.backend.service.RecurringExpenseService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/recurring")
@RequiredArgsConstructor
public class RecurringExpenseController {

    private final RecurringExpenseService service;

    @GetMapping
    public ResponseEntity<List<RecurringExpenseDto>> getAll(Authentication auth) {
        return ResponseEntity.ok(service.getAll(auth.getName()));
    }

    @PostMapping
    public ResponseEntity<RecurringExpenseDto> create(@RequestBody RecurringExpenseDto dto, Authentication auth) {
        return new ResponseEntity<>(service.create(dto, auth.getName()), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<RecurringExpenseDto> update(@PathVariable Long id,
                                                       @RequestBody RecurringExpenseDto dto,
                                                       Authentication auth) {
        return ResponseEntity.ok(service.update(id, dto, auth.getName()));
    }

    @PatchMapping("/{id}/toggle")
    public ResponseEntity<RecurringExpenseDto> toggle(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(service.toggleActive(id, auth.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication auth) {
        service.delete(id, auth.getName());
        return ResponseEntity.noContent().build();
    }
}
