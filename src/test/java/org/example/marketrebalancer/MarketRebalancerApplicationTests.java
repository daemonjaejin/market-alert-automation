package org.example.marketrebalancer;

import org.example.marketrebalancer.service.MarketRebalancerService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class MarketRebalancerApplicationTests {

    @Autowired
    private MarketRebalancerService marketRebalancerService;

//    @Test
//    void slackNotificationTest() {
//        String testMessage = "✅ 테스트 메시지입니다 — Slack Webhook 연동 확인 중";
//        marketRebalancerService.sendKakaoNotification(testMessage);
//    }

//    @Test void emailNotificationTest() {
//        String subject = "✅ 테스트 이메일입니다";
//        String body = "Spring Boot에서 Gmail SMTP를 통해 전송된 테스트 메시지입니다.\n\n이메일 연동이 정상적으로 작동하는지 확인 중입니다.";
//        marketRebalancerService.sendEmailNotification(subject, body);
//    }

    @Test void rebalancingCheckTest() {
        marketRebalancerService.executeRebalancingCheck();
    }

//    @Test
//    void indicatorNotificationTest() {
//        String symbol = "AAPL"; // 테스트용 종목
//        String interval = "daily";
//        int timePeriod = 14;
//        String seriesType = "close";
//
//        StringBuilder message = new StringBuilder();
//        message.append("📊 기술 지표 조회 결과 (" + symbol + ")\n\n");
//
//        try {
//            String rsi = marketRebalancerService.fetchIndicator("RSI", symbol, interval, timePeriod, seriesType);
//            message.append("📈 RSI: ").append(rsi).append("\n");
//
//            String macd = marketRebalancerService.fetchIndicator("MACD", symbol, interval, timePeriod, seriesType);
//            message.append("📉 MACD: ").append(macd).append("\n");
//
//            String sma = marketRebalancerService.fetchIndicator("SMA", symbol, interval, timePeriod, seriesType);
//            message.append("📊 SMA: ").append(sma).append("\n");
//
//            String ema = marketRebalancerService.fetchIndicator("EMA", symbol, interval, timePeriod, seriesType);
//            message.append("📊 EMA: ").append(ema).append("\n");
//
//        } catch (Exception e) {
//            message.append("❗ 지표 조회 중 오류 발생: ").append(e.getMessage());
//        }
//
//        // Slack Webhook 전송
//        marketRebalancerService.sendKakaoNotification(message.toString());
//
//        // 이메일 전송
//        marketRebalancerService.sendEmailNotification("기술 지표 알림 - " + symbol, message.toString());
//    }
}
