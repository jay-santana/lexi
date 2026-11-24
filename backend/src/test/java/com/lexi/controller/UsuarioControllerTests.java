package com.lexi.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.SQLException;

import javax.sql.DataSource;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;


@SpringBootTest
@AutoConfigureMockMvc
class UsuarioControllerTests {

    private static final String CADASTRO_VALIDO = """
            {"nome":"  Ana Silva  ","email":"  ANA@EXEMPLO.COM  ","senha":"Senha123!"}
            """;

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private DataSource dataSource;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void limparUsuarios() throws SQLException {
        try (Connection conexao = dataSource.getConnection();
                var comando = conexao.prepareStatement("DELETE FROM usuario")) {
            comando.executeUpdate();
        }
    }

    @Test
    void deveCadastrarUsuarioComSenhaProtegidaEPreferenciasPadrao() throws Exception {
        mockMvc.perform(post("/api/usuarios").contentType(MediaType.APPLICATION_JSON).content(CADASTRO_VALIDO))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.idUsuario").isNumber())
                .andExpect(jsonPath("$.nome").value("Ana Silva"))
                .andExpect(jsonPath("$.email").value("ana@exemplo.com"))
                .andExpect(jsonPath("$.statusConta").value("ATIVA"))
                .andExpect(jsonPath("$.dataCadastro").isNotEmpty())
                .andExpect(jsonPath("$.senha").doesNotExist())
                .andExpect(jsonPath("$.hashSenha").doesNotExist());

        assertThat(quantidadeUsuarios()).isEqualTo(1);
        try (Connection conexao = dataSource.getConnection();
                var comando = conexao.prepareStatement("SELECT * FROM usuario");
                ResultSet usuario = comando.executeQuery()) {
            assertThat(usuario.next()).isTrue();
            assertThat(usuario.getString("nome")).isEqualTo("Ana Silva");
            assertThat(usuario.getString("email")).isEqualTo("ana@exemplo.com");
            String hashSenha = usuario.getString("hash_senha");
            assertThat(hashSenha).isNotEqualTo("Senha123!");
            assertThat(passwordEncoder.matches("Senha123!", hashSenha)).isTrue();
            assertThat(passwordEncoder.matches("OutraSenha!", hashSenha)).isFalse();
            assertThat(usuario.getString("status_conta")).isEqualTo("ATIVA");
            assertThat(usuario.getTimestamp("data_cadastro")).isNotNull();
            assertThat(usuario.getTimestamp("data_exclusao")).isNull();
            assertThat(usuario.getString("fonte_tipografica")).isEqualTo("Lexend");
            assertThat(usuario.getString("tema_visual")).isEqualTo("CREME");
            assertThat(usuario.getBigDecimal("velocidade_audio")).isEqualByComparingTo(new BigDecimal("1.00"));
            assertThat(usuario.getBoolean("mascara_foco_ativa")).isFalse();
        }
    }

    @Test
    void deveRecusarEmailDuplicadoIgnorandoMaiusculasEEspacos() throws Exception {
        mockMvc.perform(post("/api/usuarios").contentType(MediaType.APPLICATION_JSON).content(CADASTRO_VALIDO))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/usuarios").contentType(MediaType.APPLICATION_JSON).content("""
                {"nome":"Outra Pessoa","email":"Ana@Exemplo.Com","senha":"OutraSenha!"}
                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("Este e-mail já está cadastrado."));

        assertThat(quantidadeUsuarios()).isEqualTo(1);
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "{}",
            "{\"email\":\"ana@exemplo.com\",\"senha\":\"Senha123!\"}",
            "{\"nome\":\"   \",\"email\":\"ana@exemplo.com\",\"senha\":\"Senha123!\"}",
            "{\"nome\":\"Ana\",\"email\":\"invalido\",\"senha\":\"Senha123!\"}",
            "{\"nome\":\"Ana\",\"email\":\"   \",\"senha\":\"Senha123!\"}",
            "{\"nome\":\"Ana\",\"email\":\"ana@exemplo.com\",\"senha\":\"1234567\"}",
            "{\"nome\":\"Ana\",\"email\":\"ana@exemplo.com\",\"senha\":\"        \"}",
            "{\"nome\":null,\"email\":null,\"senha\":null}"
    })
    void deveRecusarCamposInvalidosSemPersistir(String corpo) throws Exception {
        mockMvc.perform(post("/api/usuarios").contentType(MediaType.APPLICATION_JSON).content(corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erros").isMap())
                .andExpect(jsonPath("$.senha").doesNotExist())
                .andExpect(jsonPath("$.hashSenha").doesNotExist());

        assertThat(quantidadeUsuarios()).isZero();
    }

    @Test
    void deveRecusarCamposAcimaDosLimites() throws Exception {
        String corpo = """
                {"nome":"%s","email":"%s@exemplo.com","senha":"%s"}
                """.formatted("a".repeat(121), "a".repeat(151), "s".repeat(129));

        mockMvc.perform(post("/api/usuarios").contentType(MediaType.APPLICATION_JSON).content(corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erros.nome").isNotEmpty())
                .andExpect(jsonPath("$.erros.email").isNotEmpty())
                .andExpect(jsonPath("$.erros.senha").isNotEmpty());

        assertThat(quantidadeUsuarios()).isZero();
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "null", "{", "[]"})
    void deveRecusarCorpoAusenteOuJsonInvalido(String corpo) throws Exception {
        mockMvc.perform(post("/api/usuarios").contentType(MediaType.APPLICATION_JSON).content(corpo))
                .andExpect(status().isBadRequest());

        assertThat(quantidadeUsuarios()).isZero();
    }

    @Test
    void devePreservarEspacosESuportarUnicodeNaSenha() throws Exception {
        String senha = "  Senha com acentuação 🔐  ";
        String corpo = """
                {"nome":"Ana","email":"ana@exemplo.com","senha":"%s"}
                """.formatted(senha);

        mockMvc.perform(post("/api/usuarios").contentType(MediaType.APPLICATION_JSON).content(corpo))
                .andExpect(status().isCreated());

        try (Connection conexao = dataSource.getConnection();
                var comando = conexao.prepareStatement("SELECT hash_senha FROM usuario");
                ResultSet resultado = comando.executeQuery()) {
            assertThat(resultado.next()).isTrue();
            String hashSenha = resultado.getString("hash_senha");
            assertThat(passwordEncoder.matches(senha, hashSenha)).isTrue();
            assertThat(passwordEncoder.matches(senha.strip(), hashSenha)).isFalse();
        }
    }

    @Test
    void deveTratarTextoSqlComoDadoDoUsuario() throws Exception {
        mockMvc.perform(post("/api/usuarios").contentType(MediaType.APPLICATION_JSON).content("""
                {"nome":"Robert'); DROP TABLE usuario; --","email":"robert@exemplo.com","senha":"Senha123!"}
                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nome").value("Robert'); DROP TABLE usuario; --"));

        mockMvc.perform(post("/api/usuarios").contentType(MediaType.APPLICATION_JSON).content(CADASTRO_VALIDO))
                .andExpect(status().isCreated());
        assertThat(quantidadeUsuarios()).isEqualTo(2);
    }

    private long quantidadeUsuarios() throws SQLException {
        try (Connection conexao = dataSource.getConnection();
                var comando = conexao.prepareStatement("SELECT COUNT(*) FROM usuario");
                ResultSet resultado = comando.executeQuery()) {
            resultado.next();
            return resultado.getLong(1);
        }
    }
}
