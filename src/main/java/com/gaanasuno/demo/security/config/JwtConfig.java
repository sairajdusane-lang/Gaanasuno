package com.gaanasuno.demo.security.config;



import com.gaanasuno.demo.security.service.JWTService;
import com.gaanasuno.demo.security.jwt.JwtProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class JwtConfig {

    @Bean
    public JWTService jwtService(JwtProperties jwtProperties) {
        return new JWTService(
                jwtProperties.getSecret(),
                jwtProperties.getExpiration()
        );
    }
}
