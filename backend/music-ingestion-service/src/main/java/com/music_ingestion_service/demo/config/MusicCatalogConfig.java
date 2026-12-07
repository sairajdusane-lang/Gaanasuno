package com.music_ingestion_service.demo.config;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class MusicCatalogConfig {

    @Bean
    public RestClient musicCatalogRestClient(
            @Value("${music-catalog.base-url}") String baseUrl) {

        return RestClient.builder()
                .baseUrl(baseUrl)
                .defaultHeader("Content-Type", "application/json")
                .build();
    }
}
