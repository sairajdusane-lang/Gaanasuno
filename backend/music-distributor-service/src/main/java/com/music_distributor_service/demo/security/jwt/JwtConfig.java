package com.music_distributor_service.demo.security.jwt;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableConfigurationProperties(JwtProperties.class)
public class JwtConfig {

    @Bean
    public JWTService jwtService(JwtProperties jwtProperties) {
        return new JWTService(
                jwtProperties.getSecret(),
                jwtProperties.getExpiration()
        );
    }
}

