package org.example.marketrebalancer.job;

import org.example.marketrebalancer.service.MarketRebalancerService;
import org.quartz.Job;
import org.quartz.JobExecutionContext;
import org.quartz.JobExecutionException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * 8) Quartz 스케줄러 Job
 * 매일 오전 10시, 오후 6시 실행
 */
@Component
public class RebalancingJob implements Job {

    private static final Logger log = LoggerFactory.getLogger(RebalancingJob.class);

    private final MarketRebalancerService marketRebalancerService;

    public RebalancingJob(MarketRebalancerService marketRebalancerService) {
        this.marketRebalancerService = marketRebalancerService;
    }

    @Override
    public void execute(JobExecutionContext context) throws JobExecutionException {
        log.info("리밸런싱 스케줄 작업 실행");
        try {
            marketRebalancerService.executeRebalancingCheck();
        } catch (Exception e) {
            log.error("리밸런싱 체크 중 오류 발생", e);
            throw new JobExecutionException(e);
        }
    }
}
