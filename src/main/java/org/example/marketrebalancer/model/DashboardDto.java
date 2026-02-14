package org.example.marketrebalancer.model;

public record DashboardDto(
        Integer fearGreedIndex,
        Double rsi,
        MacdData macdData,
        Double vix,
        MarketState marketState
) {}