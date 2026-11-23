package com.lexi.repository;

import static org.junit.jupiter.api.Assertions.*;

import java.io.StringReader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.SQLException;
import java.util.UUID;

import org.h2.jdbcx.JdbcDataSource;
import org.h2.tools.RunScript;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class TextoRepositoryTests {
    private JdbcDataSource dataSource;
    private TextoRepository repository;

    @BeforeEach
    void criarBancoComScriptDoProjeto() throws Exception {
        dataSource = new JdbcDataSource();
        dataSource.setURL("jdbc:h2:mem:" + UUID.randomUUID() + ";MODE=MySQL;DB_CLOSE_DELAY=-1");
        // Usa o DDL oficial, sem os comandos administrativos específicos do MySQL.
        String ddl = Files.readString(Path.of("../database/lexi_create_tables.sql"));
        ddl = ddl.substring(ddl.indexOf("CREATE TABLE"), ddl.indexOf("SHOW TABLES;"));
        try (Connection connection = dataSource.getConnection()) {
            RunScript.execute(connection, new StringReader(ddl));
        }
        repository = new TextoRepository(dataSource);
    }

    @Test
    void devePersistirTextoIntegralEAbrirPorOutroRepositorio() throws Exception {
        String original = "  Ação, café e leitura 🔐\n\n  <script>texto literal</script>  ";
        var salvo = repository.salvar("Meu título", original);
        var reaberto = new TextoRepository(dataSource).buscar(salvo.id()).orElseThrow();
        assertEquals(original, reaberto.texto());
        assertEquals("Meu título", reaberto.titulo());
        assertNotNull(reaberto.dataAdicao());
        assertEquals(salvo.id(), repository.listar().getFirst().id());
    }

    @Test
    void deveGuardarConteudoNoLimiteESqlComoTexto() throws Exception {
        String inicio = "'); DROP TABLE documento; --";
        String original = inicio + "a".repeat(50_000 - inicio.length());
        var salvo = repository.salvar("Título ' de teste", original);
        assertEquals(original, repository.buscar(salvo.id()).orElseThrow().texto());
        assertEquals(1, repository.listar().size());
    }

    @Test
    void deveReutilizarCategoriaEListarMaisRecentesPrimeiro() throws Exception {
        var primeiro = repository.salvar("Primeiro", "Um");
        var segundo = repository.salvar("Segundo", "Dois");
        assertEquals(segundo.id(), repository.listar().get(0).id());
        assertEquals(primeiro.id(), repository.listar().get(1).id());
        assertEquals(1, contar("categoria"));
    }

    @Test
    void deveDesfazerCategoriaSeDocumentoNaoForGravado() throws Exception {
        try (var connection = dataSource.getConnection(); var statement = connection.createStatement()) {
            statement.execute("ALTER TABLE documento ADD CONSTRAINT rejeitar_titulo CHECK (titulo <> 'Falha')");
        }
        assertThrows(SQLException.class, () -> repository.salvar("Falha", "Conteúdo"));
        assertEquals(0, contar("categoria"));
        assertEquals(0, contar("documento"));
    }

    @Test
    void naoDeveExporDocumentosAssociadosAContaOuArquivos() throws Exception {
        var usuario = repository.salvar("Privado", "Conteúdo de conta");
        var arquivo = repository.salvar("Arquivo", "PDF");
        try (var connection = dataSource.getConnection(); var statement = connection.createStatement()) {
            statement.execute("INSERT INTO usuario (id_usuario, nome) VALUES (100, 'Teste')");
            statement.execute("UPDATE documento SET id_usuario = 100 WHERE id_documento = " + usuario.id());
            statement.execute("UPDATE documento SET formato_original = 'PDF' WHERE id_documento = " + arquivo.id());
        }
        assertTrue(repository.listar().isEmpty());
        assertTrue(repository.buscar(usuario.id()).isEmpty());
        assertTrue(repository.buscar(arquivo.id()).isEmpty());
        assertTrue(repository.buscar(999).isEmpty());
    }

    private int contar(String tabela) throws SQLException {
        try (var connection = dataSource.getConnection();
                var statement = connection.createStatement();
                var result = statement.executeQuery("SELECT COUNT(*) FROM " + tabela)) {
            result.next();
            return result.getInt(1);
        }
    }
}
