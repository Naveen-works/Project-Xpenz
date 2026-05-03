package com.example.backend.repository;

import com.example.backend.model.entity.ExpenseGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ExpenseGroupRepository extends JpaRepository<ExpenseGroup, Long> {
    @Query("SELECT DISTINCT g FROM ExpenseGroup g JOIN g.members m WHERE m.user.id = :userId")
    List<ExpenseGroup> findGroupsByUserId(@Param("userId") Long userId);
}
