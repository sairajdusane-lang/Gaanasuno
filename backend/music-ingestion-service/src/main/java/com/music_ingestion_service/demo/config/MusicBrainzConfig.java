
package com.music_ingestion_service.demo.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.ClientHttpRequestExecution;
import org.springframework.http.client.ClientHttpResponse;
import org.springframework.http.HttpRequest;
import org.springframework.web.client.RestClient;

import java.io.IOException;
import java.time.Duration;

@Configuration
public class MusicBrainzConfig {

    private static final Object RATE_LIMIT_LOCK = new Object();

    private static final long MIN_REQUEST_INTERVAL_NANOS =
            Duration.ofMillis(1100).toNanos();

    private static long lastRequestStartedAtNanos = 0L;

    @Bean
    public RestClient musicBrainzRestClient(
            @Value("${musicbrainz.base-url}") String baseUrl,
            @Value("${musicbrainz.user-agent}") String userAgent
    ) {

        return RestClient.builder()
                .baseUrl(baseUrl)
                .defaultHeader("User-Agent", userAgent)
                .defaultHeader("Accept", "application/json")
                .requestInterceptor(this::rateLimitRequests)
                .build();
    }

    private ClientHttpResponse rateLimitRequests(
            HttpRequest request,
            byte[] body,
            ClientHttpRequestExecution execution
    ) throws IOException {

        synchronized (RATE_LIMIT_LOCK) {

            long now = System.nanoTime();

            long elapsed = now - lastRequestStartedAtNanos;

            long waitNanos =
                    MIN_REQUEST_INTERVAL_NANOS - elapsed;

            if (waitNanos > 0) {

                long millis = waitNanos / 1_000_000;
                int nanos = (int) (waitNanos % 1_000_000);

                try {
                    Thread.sleep(millis, nanos);

                } catch (InterruptedException ex) {
                    Thread.currentThread().interrupt();

                    throw new IOException(
                            "Interrupted while waiting for MusicBrainz rate limit.",
                            ex
                    );
                }
            }

            lastRequestStartedAtNanos = System.nanoTime();
        }

        return execution.execute(request, body);
    }
}
