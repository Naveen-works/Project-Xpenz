package com.example.backend.repository;

import com.example.backend.model.entity.Prediction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PredictionRepository extends JpaRepository<Prediction, Long> {
    List<Prediction> findByUserIdAndTargetMonthAndTargetYear(Long userId, Integer targetMonth, Integer targetYear);
}
