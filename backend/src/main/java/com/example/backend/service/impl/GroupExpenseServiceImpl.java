package com.example.backend.service.impl;

import com.example.backend.dto.GroupDto;
import com.example.backend.dto.GroupExpenseDto;
import com.example.backend.dto.SplitDebtDto;
import com.example.backend.model.entity.*;
import com.example.backend.repository.*;
import com.example.backend.service.GroupExpenseService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GroupExpenseServiceImpl implements GroupExpenseService {

    private final ExpenseGroupRepository groupRepository;
    private final GroupMemberRepository memberRepository;
    private final GroupExpenseRepository groupExpenseRepository;
    private final ExpenseSplitRepository splitRepository;
    private final UserRepository userRepository;

    @Override
    public List<GroupDto> getGroups(String email) {
        User user = getUser(email);
        return groupRepository.findGroupsByUserId(user.getId())
                .stream().map(this::toGroupDto).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public GroupDto createGroup(GroupDto dto, String email) {
        User user = getUser(email);
        ExpenseGroup group = ExpenseGroup.builder()
                .name(dto.getName()).description(dto.getDescription()).createdBy(user).build();
        ExpenseGroup saved = groupRepository.save(group);

        // Auto-add creator as member
        GroupMember member = GroupMember.builder().group(saved).user(user).build();
        memberRepository.save(member);
        return toGroupDto(groupRepository.findById(saved.getId()).orElseThrow());
    }

    @Override
    @Transactional
    public GroupDto addMember(Long groupId, String memberEmail, String currentUserEmail) {
        ExpenseGroup group = groupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));
        User currentUser = getUser(currentUserEmail);
        if (!memberRepository.existsByGroupIdAndUserId(groupId, currentUser.getId()))
            throw new RuntimeException("Not a group member");

        User newMember = userRepository.findByEmail(memberEmail)
                .orElseThrow(() -> new RuntimeException("User not found: " + memberEmail));
        if (!memberRepository.existsByGroupIdAndUserId(groupId, newMember.getId())) {
            memberRepository.save(GroupMember.builder().group(group).user(newMember).build());
        }
        return toGroupDto(groupRepository.findById(groupId).orElseThrow());
    }

    @Override
    public List<GroupExpenseDto> getGroupExpenses(Long groupId, String email) {
        User user = getUser(email);
        if (!memberRepository.existsByGroupIdAndUserId(groupId, user.getId()))
            throw new RuntimeException("Not a group member");
        return groupExpenseRepository.findByGroupIdOrderByDateDesc(groupId)
                .stream().map(this::toExpenseDto).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public GroupExpenseDto addGroupExpense(Long groupId, GroupExpenseDto dto, String email) {
        User user = getUser(email);
        ExpenseGroup group = groupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));
        if (!memberRepository.existsByGroupIdAndUserId(groupId, user.getId()))
            throw new RuntimeException("Not a group member");

        GroupExpense expense = GroupExpense.builder()
                .group(group).paidBy(user).amount(dto.getAmount())
                .description(dto.getDescription()).date(dto.getDate()).build();
        GroupExpense saved = groupExpenseRepository.save(expense);

        // Equal split among all members
        List<GroupMember> members = group.getMembers();
        BigDecimal share = dto.getAmount().divide(BigDecimal.valueOf(members.size()), 2, RoundingMode.HALF_UP);
        for (GroupMember m : members) {
            ExpenseSplit split = ExpenseSplit.builder()
                    .groupExpense(saved).user(m.getUser())
                    .shareAmount(share).settled(m.getUser().getId().equals(user.getId())).build();
            splitRepository.save(split);
        }
        return toExpenseDto(groupExpenseRepository.findById(saved.getId()).orElseThrow());
    }

    @Override
    public List<SplitDebtDto> getSimplifiedDebts(Long groupId, String email) {
        User user = getUser(email);
        if (!memberRepository.existsByGroupIdAndUserId(groupId, user.getId()))
            throw new RuntimeException("Not a group member");

        List<GroupExpense> expenses = groupExpenseRepository.findByGroupIdOrderByDateDesc(groupId);

        // net balance per user: positive = owed TO this user, negative = this user owes
        Map<Long, BigDecimal> netBalance = new HashMap<>();
        Map<Long, String> userNames = new HashMap<>();

        for (GroupExpense exp : expenses) {
            User payer = exp.getPaidBy();
            netBalance.merge(payer.getId(), exp.getAmount(), BigDecimal::add);
            userNames.put(payer.getId(), payer.getName());

            if (exp.getSplits() != null) {
                for (ExpenseSplit split : exp.getSplits()) {
                    if (!split.getSettled()) {
                        netBalance.merge(split.getUser().getId(), split.getShareAmount().negate(), BigDecimal::add);
                        userNames.put(split.getUser().getId(), split.getUser().getName());
                    }
                }
            }
        }

        // Greedy debt simplification
        return simplifyDebts(netBalance, userNames);
    }

    private List<SplitDebtDto> simplifyDebts(Map<Long, BigDecimal> balances, Map<Long, String> names) {
        List<SplitDebtDto> result = new ArrayList<>();
        List<Map.Entry<Long, BigDecimal>> list = new ArrayList<>(balances.entrySet());

        while (true) {
            list.sort(Map.Entry.comparingByValue());
            BigDecimal minVal = list.get(0).getValue();
            BigDecimal maxVal = list.get(list.size() - 1).getValue();
            if (minVal.compareTo(BigDecimal.ZERO) >= 0) break;

            BigDecimal transferAmt = minVal.abs().min(maxVal);
            Map.Entry<Long, BigDecimal> debtor = list.get(0);
            Map.Entry<Long, BigDecimal> creditor = list.get(list.size() - 1);

            result.add(SplitDebtDto.builder()
                    .fromUserId(debtor.getKey()).fromUserName(names.get(debtor.getKey()))
                    .toUserId(creditor.getKey()).toUserName(names.get(creditor.getKey()))
                    .amount(transferAmt).build());

            balances.put(debtor.getKey(), debtor.getValue().add(transferAmt));
            balances.put(creditor.getKey(), creditor.getValue().subtract(transferAmt));
            list = new ArrayList<>(balances.entrySet());

            boolean allZero = list.stream().allMatch(e -> e.getValue().compareTo(BigDecimal.valueOf(0.01)) < 0);
            if (allZero) break;
        }
        return result;
    }

    private GroupDto toGroupDto(ExpenseGroup g) {
        List<String> memberNames = g.getMembers() == null ? List.of() :
                g.getMembers().stream().map(m -> m.getUser().getName()).collect(Collectors.toList());
        return GroupDto.builder().id(g.getId()).name(g.getName()).description(g.getDescription())
                .createdByName(g.getCreatedBy().getName()).createdAt(g.getCreatedAt())
                .memberNames(memberNames).memberCount(memberNames.size()).build();
    }

    private GroupExpenseDto toExpenseDto(GroupExpense e) {
        List<GroupExpenseDto.SplitDetailDto> splits = e.getSplits() == null ? List.of() :
                e.getSplits().stream().map(s -> GroupExpenseDto.SplitDetailDto.builder()
                        .userId(s.getUser().getId()).userName(s.getUser().getName())
                        .shareAmount(s.getShareAmount()).settled(s.getSettled()).build())
                .collect(Collectors.toList());
        return GroupExpenseDto.builder().id(e.getId()).groupId(e.getGroup().getId())
                .paidByName(e.getPaidBy().getName()).paidById(e.getPaidBy().getId())
                .amount(e.getAmount()).description(e.getDescription()).date(e.getDate())
                .splits(splits).build();
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
    }
}
