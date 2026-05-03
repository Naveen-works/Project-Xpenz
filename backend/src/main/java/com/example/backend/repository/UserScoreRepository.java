package com.example.backend.repository;

import com.example.backend.model.entity.UserScore;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserScoreRepository extends JpaRepository<UserScore, Long> {
    Optional<UserScore> findFirstByUserIdAndMonthAndYearOrderByCalculatedAtDesc(Long userId, Integer month, Integer year);
    List<UserScore> findByUserIdOrderByYearDescMonthDesc(Long userId);
}
