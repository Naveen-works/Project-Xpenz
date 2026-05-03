package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class SplitDebtDto {
    private String fromUserName;
    private Long fromUserId;
    private String toUserName;
    private Long toUserId;
    private BigDecimal amount;
}
