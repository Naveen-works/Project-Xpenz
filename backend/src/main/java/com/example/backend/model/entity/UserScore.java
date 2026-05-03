package com.example.backend.model.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "user_scores")
public class UserScore {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private Integer score; // 0-100

    @Column(name = "budget_score")
    private Integer budgetScore; // sub-score out of 40

    @Column(name = "consistency_score")
    private Integer consistencyScore; // sub-score out of 30

    @Column(name = "category_score")
    private Integer categoryScore; // sub-score out of 30

    @Column(name = "badges", length = 500)
    private String badges; // JSON array of badge names

    @Column(nullable = false)
    private Integer month;

    @Column(nullable = false)
    private Integer year;

    @Column(name = "calculated_at")
    private LocalDateTime calculatedAt;
}
