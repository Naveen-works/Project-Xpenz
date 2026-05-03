package com.example.backend.Controller;

import com.example.backend.dto.ForecastResponseDto;
import com.example.backend.dto.InsightDto;
import com.example.backend.service.InsightService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/insights")
@RequiredArgsConstructor
public class InsightController {

    private final InsightService insightService;

    @GetMapping
    public ResponseEntity<List<InsightDto>> getInsights(Authentication auth) {
        return ResponseEntity.ok(insightService.getInsights(auth.getName()));
    }

    @PostMapping("/generate")
    public ResponseEntity<ForecastResponseDto> generateInsights(Authentication auth) {
        return ResponseEntity.ok(insightService.generateInsights(auth.getName()));
    }
}
