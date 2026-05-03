package com.example.backend.Controller;

import com.example.backend.dto.GroupDto;
import com.example.backend.dto.GroupExpenseDto;
import com.example.backend.dto.SplitDebtDto;
import com.example.backend.service.GroupExpenseService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/groups")
@RequiredArgsConstructor
public class GroupController {

    private final GroupExpenseService groupService;

    @GetMapping
    public ResponseEntity<List<GroupDto>> getGroups(Authentication auth) {
        return ResponseEntity.ok(groupService.getGroups(auth.getName()));
    }

    @PostMapping
    public ResponseEntity<GroupDto> createGroup(@RequestBody GroupDto dto, Authentication auth) {
        return new ResponseEntity<>(groupService.createGroup(dto, auth.getName()), HttpStatus.CREATED);
    }

    @PostMapping("/{id}/members")
    public ResponseEntity<GroupDto> addMember(@PathVariable Long id,
                                               @RequestBody Map<String, String> body,
                                               Authentication auth) {
        return ResponseEntity.ok(groupService.addMember(id, body.get("email"), auth.getName()));
    }

    @GetMapping("/{id}/expenses")
    public ResponseEntity<List<GroupExpenseDto>> getExpenses(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(groupService.getGroupExpenses(id, auth.getName()));
    }

    @PostMapping("/{id}/expenses")
    public ResponseEntity<GroupExpenseDto> addExpense(@PathVariable Long id,
                                                       @RequestBody GroupExpenseDto dto,
                                                       Authentication auth) {
        return new ResponseEntity<>(groupService.addGroupExpense(id, dto, auth.getName()), HttpStatus.CREATED);
    }

    @GetMapping("/{id}/debts")
    public ResponseEntity<List<SplitDebtDto>> getDebts(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(groupService.getSimplifiedDebts(id, auth.getName()));
    }
}
