package org.example.marketrebalancer.controller;

import org.example.marketrebalancer.model.DashboardDto;
import org.example.marketrebalancer.model.MacdData;
import org.example.marketrebalancer.model.MarketState;
import org.example.marketrebalancer.service.MarketRebalancerService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;

@Controller
public class DashboardController {

    private final MarketRebalancerService marketRebalancerService;

    public DashboardController(MarketRebalancerService marketRebalancerService) {
        this.marketRebalancerService = marketRebalancerService;
    }

    @GetMapping("/")
    public String dashboard(Model model) {
        model.addAttribute("data", getDashboardData());
        return "dashboard";
    }

    @PostMapping("/check-now")
    public String checkNow(Model model) {
        marketRebalancerService.executeRebalancingCheck();
        model.addAttribute("data", getDashboardData());
        model.addAttribute("message", "리밸런싱 체크가 즉시 실행되었으며 알림이 발송되었습니다.");
        return "dashboard";
    }

    private DashboardDto getDashboardData() {
        Integer fng = marketRebalancerService.getFearGreedIndex();
        Double rsi = marketRebalancerService.getRSI("QQQ");
        MacdData macd = marketRebalancerService.getMACD("QQQ");
        Double vix = marketRebalancerService.getVIX();
        MarketState state = marketRebalancerService.determineMarketState(fng, rsi, vix, macd);

        return new DashboardDto(fng, rsi, macd, vix, state);
    }
}