package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class UserScoreDto {
    private Integer score;        // 0-100
    private String grade;         // A / B / C / D / F
    private Integer budgetScore;
    private Integer consistencyScore;
    private Integer categoryScore;
    private List<String> badges;
    private Integer month;
    private Integer year;
}
