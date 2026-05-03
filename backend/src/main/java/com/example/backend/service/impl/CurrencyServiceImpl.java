package com.example.backend.service.impl;

import com.example.backend.dto.CurrencyRateDto;
import com.example.backend.service.CurrencyService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class CurrencyServiceImpl implements CurrencyService {

    @Value("${exchange.api.key}")
    private String apiKey;

    @Value("${exchange.api.base-url}")
    private String baseUrl;

    private final ObjectMapper objectMapper;
    private final RestClient restClient = RestClient.create();

    // Simple in-memory cache: baseCurrency -> {rates, timestamp}
    private final ConcurrentHashMap<String, CachedRates> cache = new ConcurrentHashMap<>();
    private static final long CACHE_TTL_MS = 3600_000; // 1 hour

    @Override
    public BigDecimal getRate(String from, String to) {
        if (from.equals(to)) return BigDecimal.ONE;
        CurrencyRateDto rates = getAllRates(from);
        BigDecimal rate = rates.getRates().get(to);
        if (rate == null) throw new RuntimeException("Unsupported currency: " + to);
        return rate;
    }

    @Override
    public CurrencyRateDto getAllRates(String base) {
        String upperBase = base.toUpperCase();
        CachedRates cached = cache.get(upperBase);
        if (cached != null && (Instant.now().toEpochMilli() - cached.timestamp) < CACHE_TTL_MS) {
            return new CurrencyRateDto(upperBase, cached.rates);
        }

        try {
            String url = baseUrl + "/" + apiKey + "/latest/" + upperBase;
            String json = restClient.get().uri(url).retrieve().body(String.class);
            JsonNode root = objectMapper.readTree(json);

            Map<String, BigDecimal> rates = new HashMap<>();
            JsonNode conversionRates = root.get("conversion_rates");
            conversionRates.fields().forEachRemaining(entry ->
                rates.put(entry.getKey(), entry.getValue().decimalValue().setScale(6, RoundingMode.HALF_UP))
            );

            cache.put(upperBase, new CachedRates(rates, Instant.now().toEpochMilli()));
            return new CurrencyRateDto(upperBase, rates);
        } catch (Exception e) {
            throw new RuntimeException("Failed to fetch currency rates: " + e.getMessage());
        }
    }

    private static class CachedRates {
        Map<String, BigDecimal> rates;
        long timestamp;
        CachedRates(Map<String, BigDecimal> rates, long timestamp) {
            this.rates = rates;
            this.timestamp = timestamp;
        }
    }
}
