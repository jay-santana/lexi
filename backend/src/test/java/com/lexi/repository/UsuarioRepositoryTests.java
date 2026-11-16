package com.lexi.repository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.nio.charset.StandardCharsets;
import java.sql.Connection;
import java.util.UUID;

import org.h2.jdbcx.JdbcDataSource;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.lexi.entity.Usuario;
import com.lexi.exception.EmailJaCadastradoException;

class UsuarioRepositoryTests {

    private Connection conexaoTeste;
    private UsuarioRepository repository;

    @BeforeEach
    void prepararBancoSemSpring() throws Exception {
        JdbcDataSource dataSource = new JdbcDataSource();
        dataSource.setURL("jdbc:h2:mem:usuario_" + UUID.randomUUID() + ";MODE=MySQL");
        conexaoTeste = dataSource.getConnection();
        repository = new UsuarioRepository(dataSource);

        try (var arquivo = getClass().getResourceAsStream("/sql/schema-test.sql");
                var comando = conexaoTeste.createStatement()) {
            comando.execute(new String(arquivo.readAllBytes(), StandardCharsets.UTF_8));
        }
    }

    @AfterEach
    void fecharBanco() throws Exception {
        if (conexaoTeste != null) {
            conexaoTeste.close();
        }
    }

    @Test
    void deveRejeitarDuplicidadeNoBancoSemDependerDaConsultaPrevia() throws Exception {
        Usuario primeiro = criarUsuario("ana@exemplo.com");
        repository.salvar(primeiro);

        assertThatThrownBy(() -> repository.salvar(criarUsuario("ANA@EXEMPLO.COM")))
                .isInstanceOf(EmailJaCadastradoException.class);

        try (var comando = conexaoTeste.prepareStatement("SELECT COUNT(*) FROM usuario");
                var resultado = comando.executeQuery()) {
            assertThat(resultado.next()).isTrue();
            assertThat(resultado.getLong(1)).isEqualTo(1);
        }
    }

    @Test
    void deveConsultarEmailPorParametroSemExecutarTextoSql() {
        repository.salvar(criarUsuario("ana@exemplo.com"));

        assertThat(repository.existsByEmailIgnoreCase("ANA@EXEMPLO.COM")).isTrue();
        assertThat(repository.existsByEmailIgnoreCase("' OR 1=1 --")).isFalse();
    }

    private Usuario criarUsuario(String email) {
        Usuario usuario = new Usuario();
        usuario.setNome("Ana Silva");
        usuario.setEmail(email);
        usuario.setHashSenha("hash-ficticio-usado-apenas-no-teste-de-persistencia");
        return usuario;
    }
}
