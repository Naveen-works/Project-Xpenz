package com.example.backend.service;

import com.example.backend.dto.GroupDto;
import com.example.backend.dto.GroupExpenseDto;
import com.example.backend.dto.SplitDebtDto;
import java.util.List;

public interface GroupExpenseService {
    List<GroupDto> getGroups(String email);
    GroupDto createGroup(GroupDto dto, String email);
    GroupDto addMember(Long groupId, String memberEmail, String currentUserEmail);
    List<GroupExpenseDto> getGroupExpenses(Long groupId, String email);
    GroupExpenseDto addGroupExpense(Long groupId, GroupExpenseDto dto, String email);
    List<SplitDebtDto> getSimplifiedDebts(Long groupId, String email);
}
