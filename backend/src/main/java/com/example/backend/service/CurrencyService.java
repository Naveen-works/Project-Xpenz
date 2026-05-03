package com.example.backend.service;

import com.example.backend.dto.CurrencyRateDto;
import java.math.BigDecimal;

public interface CurrencyService {
    BigDecimal getRate(String from, String to);
    CurrencyRateDto getAllRates(String base);
}
