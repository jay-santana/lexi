package com.lexi.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class TextoWebConfig implements WebMvcConfigurer {

    private final String[] origens;

    public TextoWebConfig(
            @Value("${app.frontend-origins:http://localhost:5173,http://127.0.0.1:5173}") String[] origens) {
        this.origens = origens;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/auth/**")
            .allowedOrigins(origens)
            .allowedMethods("GET", "POST")
            .allowedHeaders("Content-Type")
            .allowCredentials(true);
        registry.addMapping("/api/textos/**")
            .allowedOrigins(origens)
            .allowedMethods("GET", "POST", "PUT", "DELETE")
            .allowedHeaders("Content-Type")
            .allowCredentials(true);
        registry.addMapping("/api/**")
            .allowedOrigins(origens)
            .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
            .allowedHeaders("Content-Type", "Authorization");
    }
}
