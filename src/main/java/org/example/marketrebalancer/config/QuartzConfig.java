package org.example.marketrebalancer.config;

import org.example.marketrebalancer.job.RebalancingJob;
import org.quartz.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class QuartzConfig {

    private static final Logger log = LoggerFactory.getLogger(QuartzConfig.class);

    @Bean
    public JobDetail rebalancingJobDetail() {
        log.info("🔥 JobDetail 생성됨: rebalancingJob");
        return JobBuilder.newJob(RebalancingJob.class)
                .withIdentity("rebalancingJob")
                .storeDurably()
                .build();
    }

    @Bean
    public Trigger rebalancingTrigger(JobDetail rebalancingJobDetail) {
        log.info("🔥 Trigger 생성됨: rebalancingTrigger");
        return TriggerBuilder.newTrigger()
                .forJob(rebalancingJobDetail)
                .withIdentity("rebalancingTrigger")
                .withSchedule(
                        CronScheduleBuilder.cronSchedule("0 0 10,18 * * ?")
                )
                .build();
    }
}
