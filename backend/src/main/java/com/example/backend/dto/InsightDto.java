package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class InsightDto {
    private Long id;
    private String message;
    private String type; // "WARNING" | "SUCCESS" | "INFO" | "FORECAST"
    private LocalDateTime createdAt;
}
