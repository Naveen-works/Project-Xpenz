package com.example.backend.Controller;

import com.example.backend.dto.UserScoreDto;
import com.example.backend.service.ScoreService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/score")
@RequiredArgsConstructor
public class ScoreController {

    private final ScoreService scoreService;

    @GetMapping
    public ResponseEntity<UserScoreDto> getCurrentScore(Authentication auth) {
        return ResponseEntity.ok(scoreService.getCurrentScore(auth.getName()));
    }

    @GetMapping("/history")
    public ResponseEntity<List<UserScoreDto>> getHistory(Authentication auth) {
        return ResponseEntity.ok(scoreService.getScoreHistory(auth.getName()));
    }
}
