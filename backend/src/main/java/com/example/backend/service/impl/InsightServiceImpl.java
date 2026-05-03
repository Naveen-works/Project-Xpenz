package com.example.backend.service.impl;

import com.example.backend.dto.ForecastResponseDto;
import com.example.backend.dto.InsightDto;
import com.example.backend.model.entity.Expense;
import com.example.backend.model.entity.Insight;
import com.example.backend.model.entity.User;
import com.example.backend.repository.ExpenseRepository;
import com.example.backend.repository.InsightRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.service.InsightService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class InsightServiceImpl implements InsightService {

    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;
    private final InsightRepository insightRepository;
    private final ObjectMapper objectMapper;

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    private static final String GEMINI_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=";

    private final RestClient restClient = RestClient.create();

    @Override
    public ForecastResponseDto generateInsights(String email) {
        User user = getUser(email);
        LocalDate sixMonthsAgo = LocalDate.now().minusMonths(6);
        List<Expense> allExpenses = expenseRepository.findByUserIdAndDateAfterOrderByDateAsc(user.getId(), sixMonthsAgo);

        // --- Aggregate monthly data by category ---
        Map<YearMonth, Map<String, BigDecimal>> monthlyData = new LinkedHashMap<>();
        for (Expense e : allExpenses) {
            YearMonth ym = YearMonth.from(e.getDate());
            String cat = e.getCategory() != null ? e.getCategory().getName() : "Uncategorized";
            monthlyData.computeIfAbsent(ym, k -> new LinkedHashMap<>())
                    .merge(cat, e.getAmount(), BigDecimal::add);
        }

        // --- Anomaly detection: this week vs 4-week historical average ---
        LocalDate weekStart = LocalDate.now().minusDays(7);
        LocalDate fourWeeksAgo = LocalDate.now().minusDays(28);

        Map<String, BigDecimal> thisWeekByCategory = allExpenses.stream()
                .filter(e -> !e.getDate().isBefore(weekStart))
                .collect(Collectors.groupingBy(
                        e -> e.getCategory() != null ? e.getCategory().getName() : "Uncategorized",
                        Collectors.reducing(BigDecimal.ZERO, Expense::getAmount, BigDecimal::add)));

        Map<String, BigDecimal> lastFourWeeksByCategory = allExpenses.stream()
                .filter(e -> !e.getDate().isBefore(fourWeeksAgo) && e.getDate().isBefore(weekStart))
                .collect(Collectors.groupingBy(
                        e -> e.getCategory() != null ? e.getCategory().getName() : "Uncategorized",
                        Collectors.reducing(BigDecimal.ZERO, Expense::getAmount, BigDecimal::add)));

        // Compute weekly avg for last 4 weeks (divide by 3 since thisWeek is separate)
        List<String> localAnomalies = new ArrayList<>();
        thisWeekByCategory.forEach((cat, thisWeekAmt) -> {
            BigDecimal histTotal = lastFourWeeksByCategory.getOrDefault(cat, BigDecimal.ZERO);
            BigDecimal weeklyAvg = histTotal.compareTo(BigDecimal.ZERO) == 0
                    ? BigDecimal.ZERO : histTotal.divide(BigDecimal.valueOf(3), 2, RoundingMode.HALF_UP);
            if (weeklyAvg.compareTo(BigDecimal.ZERO) > 0) {
                double ratio = thisWeekAmt.divide(weeklyAvg, 4, RoundingMode.HALF_UP).doubleValue();
                if (ratio > 1.5) {
                    int pct = (int) Math.round((ratio - 1) * 100);
                    localAnomalies.add(String.format("⚠️ %s: $%.2f this week vs avg $%.2f (%d%% above average)",
                            cat, thisWeekAmt, weeklyAvg, pct));
                }
            }
        });

        // --- Build Gemini prompt ---
        String prompt = buildPrompt(monthlyData, thisWeekByCategory, lastFourWeeksByCategory);

        BigDecimal forecastAmount = BigDecimal.ZERO;
        String forecastNarrative = "Insufficient data for prediction (need at least 1 month of transactions).";
        List<String> geminiAnomalies = new ArrayList<>(localAnomalies);

        if (!allExpenses.isEmpty()) {
            try {
                String geminiResponse = callGemini(prompt);
                JsonNode parsed = objectMapper.readTree(geminiResponse);
                JsonNode text = parsed.at("/candidates/0/content/parts/0/text");
                String rawJson = text.asText().trim().replaceAll("```json", "").replaceAll("```", "").trim();
                JsonNode result = objectMapper.readTree(rawJson);

                if (result.has("forecastAmount"))
                    forecastAmount = result.get("forecastAmount").decimalValue();
                if (result.has("forecastNarrative"))
                    forecastNarrative = result.get("forecastNarrative").asText();
                if (result.has("anomalies")) {
                    result.get("anomalies").forEach(a -> geminiAnomalies.add(a.asText()));
                }
            } catch (Exception ex) {
                log.warn("Gemini API call failed, using local anomalies only: {}", ex.getMessage());
                // Fallback: compute simple moving average forecast
                List<BigDecimal> monthlyTotals = monthlyData.values().stream()
                        .map(catMap -> catMap.values().stream().reduce(BigDecimal.ZERO, BigDecimal::add))
                        .collect(Collectors.toList());
                if (!monthlyTotals.isEmpty()) {
                    BigDecimal sum = monthlyTotals.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
                    forecastAmount = sum.divide(BigDecimal.valueOf(monthlyTotals.size()), 2, RoundingMode.HALF_UP);
                    forecastNarrative = "Based on your spending history, your forecasted expenses for next month are approximately $" + forecastAmount + ".";
                }
            }
        }

        // Save insights to DB
        insightRepository.save(Insight.builder()
                .user(user).type("FORECAST")
                .message("Forecast for next month: $" + forecastAmount + ". " + forecastNarrative)
                .build());
        geminiAnomalies.forEach(a -> insightRepository.save(
                Insight.builder().user(user).type("WARNING").message(a).build()));

        List<InsightDto> recentInsights = getInsights(email);
        return ForecastResponseDto.builder()
                .forecastAmount(forecastAmount)
                .forecastNarrative(forecastNarrative)
                .anomalies(geminiAnomalies)
                .recentInsights(recentInsights)
                .build();
    }

    @Override
    public List<InsightDto> getInsights(String email) {
        User user = getUser(email);
        return insightRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().limit(10)
                .map(i -> InsightDto.builder().id(i.getId()).message(i.getMessage())
                        .type(i.getType()).createdAt(i.getCreatedAt()).build())
                .collect(Collectors.toList());
    }

    private String buildPrompt(Map<YearMonth, Map<String, BigDecimal>> monthly,
                               Map<String, BigDecimal> thisWeek,
                               Map<String, BigDecimal> lastFour) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are an expert financial analyst for the Xpenz expense platform. ");
        sb.append("Analyze the spending data and respond ONLY with a JSON object.\n\n");
        sb.append("Monthly spending by category (last 6 months):\n");
        monthly.forEach((ym, cats) -> {
            sb.append(ym).append(": ");
            cats.forEach((cat, amt) -> sb.append(cat).append("=$").append(amt.setScale(2, RoundingMode.HALF_UP)).append(" "));
            sb.append("\n");
        });
        sb.append("\nThis week's spending by category:\n");
        thisWeek.forEach((cat, amt) -> sb.append(cat).append("=$").append(amt.setScale(2, RoundingMode.HALF_UP)).append(" "));
        sb.append("\nLast 3 weeks average (per week) by category:\n");
        lastFour.forEach((cat, total) -> sb.append(cat).append("=$")
                .append(total.divide(BigDecimal.valueOf(3), 2, RoundingMode.HALF_UP)).append("/week "));

        sb.append("\n\nRespond ONLY with this JSON (no markdown, no extra text):\n");
        sb.append("{\"forecastAmount\": <number>, \"forecastNarrative\": \"<2-3 sentences>\", ");
        sb.append("\"anomalies\": [\"<formatted anomaly string>\"]}\n");
        sb.append("Flag anomalies where current week > 150% of weekly average. Format: ");
        sb.append("\"⚠️ [Category]: $X this week vs avg $Y (Z% above average)\"");
        return sb.toString();
    }

    private String callGemini(String prompt) {
        Map<String, Object> body = Map.of(
                "contents", List.of(Map.of(
                        "parts", List.of(Map.of("text", prompt))
                ))
        );
        return restClient.post()
                .uri(GEMINI_URL + geminiApiKey)
                .contentType(org.springframework.http.MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .body(String.class);
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
    }
}
