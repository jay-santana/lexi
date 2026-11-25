package com.lexi.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import javax.sql.DataSource;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class AutenticacaoControllerTests {
    @Autowired MockMvc mvc;
    @Autowired DataSource dataSource;
    @BeforeEach void preparar() throws Exception {
        try (var c = dataSource.getConnection(); var sql = c.createStatement()) { sql.executeUpdate("DELETE FROM usuario"); }
        mvc.perform(post("/api/usuarios").contentType(MediaType.APPLICATION_JSON)
                .content("{\"nome\":\"Ana\",\"email\":\"ana@exemplo.com\",\"senha\":\"Senha123!\"}"))
                .andExpect(status().isCreated());
    }
    @Test void loginSessaoELogout() throws Exception {
        var resultado = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\" ANA@EXEMPLO.COM \",\"senha\":\"Senha123!\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.email").value("ana@exemplo.com"))
                .andExpect(jsonPath("$.hashSenha").doesNotExist()).andReturn();
        var sessao = (MockHttpSession) resultado.getRequest().getSession(false);
        assertThat(sessao).isNotNull();
        mvc.perform(get("/api/auth/sessao").session(sessao)).andExpect(status().isOk());
        mvc.perform(post("/api/auth/logout").session(sessao)).andExpect(status().isNoContent());
        assertThat(sessao.isInvalid()).isTrue();
        mvc.perform(get("/api/auth/sessao")).andExpect(status().isUnauthorized());
    }
    @Test void rejeitaCredenciaisEContaExcluida() throws Exception {
        for (String corpo : new String[]{"{\"email\":\"ana@exemplo.com\",\"senha\":\"errada\"}",
                "{\"email\":\"ausente@exemplo.com\",\"senha\":\"Senha123!\"}"}) {
            mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(corpo))
                    .andExpect(status().isUnauthorized());
        }
        try (var c = dataSource.getConnection(); var sql = c.createStatement()) { sql.executeUpdate("UPDATE usuario SET status_conta = 'EXCLUIDA'"); }
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"ana@exemplo.com\",\"senha\":\"Senha123!\"}"))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest());
    }
}
