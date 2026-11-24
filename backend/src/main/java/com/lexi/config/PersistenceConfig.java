package com.lexi.config;

import javax.sql.DataSource;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.lexi.repository.UsuarioRepository;

@Configuration
public class PersistenceConfig {

    @Bean
    public UsuarioRepository usuarioRepository(DataSource dataSource) {
        return new UsuarioRepository(dataSource);
    }
}
