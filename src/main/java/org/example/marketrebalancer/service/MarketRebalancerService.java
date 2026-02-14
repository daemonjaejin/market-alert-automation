package org.example.marketrebalancer.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.example.marketrebalancer.model.MacdData;
import org.example.marketrebalancer.model.MarketState;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.*;
import java.util.function.Function;

@Service
public class MarketRebalancerService {

    private static final Logger log = LoggerFactory.getLogger(MarketRebalancerService.class);

    private final RestTemplate restTemplate;
    private final JavaMailSender mailSender;
    private final ObjectMapper objectMapper;

    @Value("${alpha.vantage.api.key}")
    private String alphaVantageApiKey;

    @Value("${kakao.webhook.url}")
    private String kakaoWebhookUrl;

    @Value("${mail.to}")
    private String mailTo;

    @Value("${mail.from}")
    private String mailFrom;

    @Value("${notification.enabled:true}")
    private boolean notificationEnabled;

    public MarketRebalancerService(RestTemplate restTemplate, JavaMailSender mailSender, ObjectMapper objectMapper) {
        this.restTemplate = restTemplate;
        this.mailSender = mailSender;
        this.objectMapper = objectMapper;
    }

    // --- 공통 헬퍼 메서드 ---

    private <T> T fetchFromApi(String url, Function<JsonNode, T> parser, String errorMessage) {
        try {
            String response = restTemplate.getForObject(url, String.class);
            JsonNode root = objectMapper.readTree(response);
            return parser.apply(root);
        } catch (Exception e) {
            log.error("{}: {}", errorMessage, e.getMessage());
            return null;
        }
    }

    private String formatValue(Number value, int decimals) {
        return value != null ? String.format("%." + decimals + "f", value) : "데이터 없음";
    }

    // --- 지표 조회 로직 ---

    public Integer getFearGreedIndex() {
        return fetchFromApi("https://api.alternative.me/fng/",
                root -> root.path("data").get(0).path("value").asInt(),
                "공포·탐욕 지수 조회 실패");
    }

    public Double getRSI(String symbol) {
        String url = UriComponentsBuilder.fromUriString("https://www.alphavantage.co/query")
                .queryParam("function", "RSI").queryParam("symbol", symbol)
                .queryParam("interval", "daily").queryParam("time_period", 14)
                .queryParam("series_type", "close").queryParam("apikey", alphaVantageApiKey).toUriString();

        return fetchFromApi(url, root -> {
            JsonNode data = root.path("Technical Analysis: RSI");
            if (data.isMissingNode()) return null;
            return data.path(data.fieldNames().next()).path("RSI").asDouble();
        }, "RSI 조회 실패");
    }

    public MacdData getMACD(String symbol) {
        String url = UriComponentsBuilder.fromUriString("https://www.alphavantage.co/query")
                .queryParam("function", "MACD").queryParam("symbol", symbol)
                .queryParam("interval", "daily").queryParam("series_type", "close")
                .queryParam("apikey", alphaVantageApiKey).toUriString();

        return fetchFromApi(url, root -> {
            JsonNode data = root.path("Technical Analysis: MACD");
            if (data.isMissingNode()) return null;
            JsonNode latest = data.path(data.fieldNames().next());
            return new MacdData(latest.path("MACD").asDouble(), latest.path("MACD_Signal").asDouble());
        }, "MACD 조회 실패");
    }

    public Double getVIX() {
        // 1) Yahoo Finance 시도
        Double yahooVix = fetchFromApi("https://query1.finance.yahoo.com/v8/finance/chart/%5EVIX", root -> {
            JsonNode quotes = root.path("chart").path("result").get(0).path("indicators").path("quote").get(0).path("close");
            for (int i = quotes.size() - 1; i >= 0; i--) {
                if (!quotes.get(i).isNull()) return quotes.get(i).asDouble();
            }
            return null;
        }, "Yahoo VIX 실패");

        if (yahooVix != null) return yahooVix;

        // 2) Fallback: Alpha Vantage
        String url = UriComponentsBuilder.fromUriString("https://www.alphavantage.co/query")
                .queryParam("function", "TIME_SERIES_DAILY").queryParam("symbol", "VIX")
                .queryParam("apikey", alphaVantageApiKey).toUriString();

        return fetchFromApi(url, root -> {
            JsonNode data = root.path("Time Series (Daily)");
            if (data.isMissingNode()) return null;
            return data.path(data.fieldNames().next()).path("4. close").asDouble();
        }, "Alpha Vantage VIX 실패");
    }

    // SMA, EMA 등도 위와 유사한 방식으로 fetchFromApi를 사용해 리팩토링 가능합니다. (생략)

    // --- 비즈니스 로직 ---

    public MarketState determineMarketState(Integer fearGreedIndex, Double rsi, Double vix, MacdData macdData) {
        if (fearGreedIndex == null || rsi == null || vix == null || macdData == null) {
            log.warn("지표 데이터가 불완전함 - 중립 유지");
            return MarketState.NEUTRAL;
        }

        int overheatCount = 0;
        int dipCount = 0;

        if (fearGreedIndex >= 75) overheatCount++;
        if (rsi >= 70) overheatCount++;
        if (vix <= 12) overheatCount++;
        if (macdData.macd() < macdData.signal()) overheatCount++;

        if (fearGreedIndex <= 25) dipCount++;
        if (rsi <= 30) dipCount++;
        if (vix >= 35) dipCount++;
        if (macdData.macd() > macdData.signal()) dipCount++;

        if (overheatCount >= 3) return MarketState.OVERHEAT;
        if (dipCount >= 3) return MarketState.DIP;
        return MarketState.NEUTRAL;
    }

    public void sendEmailNotification(String subject, String content) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(mailFrom);
            message.setTo(mailTo);
            message.setSubject(subject);
            message.setText(content);
            mailSender.send(message);
            log.info("이메일 전송 완료: {}", subject);
        } catch (Exception e) {
            log.error("이메일 전송 실패: {}", e.getMessage());
        }
    }

    public void sendSlackNotification(String message) {
        try {
            Map<String, String> body = Map.of("text", message);
            restTemplate.postForObject(kakaoWebhookUrl, body, String.class);
            log.info("슬랙 알림 전송 완료");
        } catch (Exception e) {
            log.error("슬랙 알림 실패: {}", e.getMessage());
        }
    }

    public void executeRebalancingCheck() {
        log.info("=== 리밸런싱 체크 시작 ===");

        if (!notificationEnabled) {
            log.info("알림 비활성화 상태 (테스트 환경)");
            return;
        }
        
        Integer fng = getFearGreedIndex();
        Double rsi = getRSI("QQQ");
        MacdData macd = getMACD("QQQ");
        Double vix = getVIX();
        
        MarketState state = determineMarketState(fng, rsi, vix, macd);
        
        String subject = switch (state) {
            case OVERHEAT -> "⚠️ 시장 과열 감지";
            case DIP -> "📢 시장 공포 감지 (매수 기회)";
            default -> "✅ 시장 중립 상태";
        };

        String message = """
            [시장 리밸런싱 알림]
            상태: %s
            공포·탐욕 지수: %d
            RSI: %s
            VIX: %s
            MACD: %s / Signal: %s
            """.formatted(state, fng, formatValue(rsi, 2), formatValue(vix, 2), 
                macd != null ? formatValue(macd.macd(), 4) : "N/A", 
                macd != null ? formatValue(macd.signal(), 4) : "N/A");

//        sendEmailNotification(subject, message);
        sendSlackNotification(message);
        log.info("=== 리밸런싱 체크 완료 ===");
    }
}
