package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class GroupExpenseDto {
    private Long id;
    private Long groupId;
    private String paidByName;
    private Long paidById;
    private BigDecimal amount;
    private String description;
    private LocalDate date;
    private List<SplitDetailDto> splits;

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class SplitDetailDto {
        private Long userId;
        private String userName;
        private BigDecimal shareAmount;
        private Boolean settled;
    }
}
