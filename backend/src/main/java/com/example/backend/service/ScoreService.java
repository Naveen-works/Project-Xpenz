package com.example.backend.service;

import com.example.backend.dto.UserScoreDto;
import java.util.List;

public interface ScoreService {
    UserScoreDto getCurrentScore(String email);
    List<UserScoreDto> getScoreHistory(String email);
    UserScoreDto calculateAndSave(String email, int month, int year);
}
