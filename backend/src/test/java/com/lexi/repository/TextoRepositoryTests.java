
package com.lexi.repository;

import static org.junit.jupiter.api.Assertions.*;

import java.io.StringReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.SQLException;
import java.util.UUID;

import org.h2.jdbcx.JdbcDataSource;
import org.h2.tools.RunScript;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;

import com.lexi.model.FormatoDocumento;
import org.springframework.mock.web.MockMultipartFile;

import com.lexi.service.ImportacaoDocumentoService;

class TextoRepositoryTests {

    private static final long USUARIO_1 = 1L;
    private static final long USUARIO_2 = 2L;

    private JdbcDataSource dataSource;
    private TextoRepository repository;

    @BeforeEach
    void criarBancoComScriptDoProjeto() throws Exception {
        dataSource = new JdbcDataSource();
        dataSource.setURL(
                "jdbc:h2:mem:" + UUID.randomUUID()
                + ";MODE=MySQL;DB_CLOSE_DELAY=-1");

        String ddl = Files.readString(
                Path.of("../database/schema/schema.sql"));

        ddl = ddl.substring(ddl.indexOf("CREATE TABLE"));

        try (Connection connection = dataSource.getConnection()) {
            RunScript.execute(connection, new StringReader(ddl));
        }

        criarUsuariosDeTeste();
        repository = new TextoRepository(dataSource);
    }

    private void criarUsuariosDeTeste() throws SQLException {
        try (var connection = dataSource.getConnection();
                var statement = connection.createStatement()) {

            statement.execute("""
                    INSERT INTO usuario (id_usuario, nome)
                    VALUES (1, 'Usuário 1'), (2, 'Usuário 2')
                    """);
        }
    }

    @Test
    void deveGuardarArquivoOriginalEAbrirSomenteParaODono() throws Exception {
        var importacao = new ImportacaoDocumentoService(repository);
        byte[] original = "\uFEFFAção\r\n".getBytes(StandardCharsets.UTF_8);
        var upload = new MockMultipartFile("arquivo", "Leitura.txt", "text/plain", original);

        var documento = importacao.importar(USUARIO_1, upload);

        assertEquals("Ação\r\n", documento.texto());
        var arquivo = repository.buscarArquivoPorUsuario(USUARIO_1, documento.id()).orElseThrow();
        assertEquals("Leitura.txt", arquivo.nome());
        assertEquals(FormatoDocumento.TXT, arquivo.formato());
        assertArrayEquals(original, arquivo.dados());
        assertTrue(repository.buscarArquivoPorUsuario(USUARIO_2, documento.id()).isEmpty());

        var digitado = repository.salvar(USUARIO_1, "Digitado", "Texto da Biblioteca");
        assertTrue(repository.buscarArquivoPorUsuario(USUARIO_1, digitado.id()).isEmpty());
    }

    @Test
    void devePersistirTextoIntegralEAbrirPorOutroRepositorio()
            throws Exception {

        String original =
                "  Ação, café e leitura 🔐\n\n  <script>texto literal</script>  ";

        var salvo = repository.salvar(
                USUARIO_1, "Meu título", original);

        var reaberto = new TextoRepository(dataSource)
                .buscarPorUsuario(USUARIO_1, salvo.id())
                .orElseThrow();

        assertEquals(original, reaberto.texto());
        assertEquals("Meu título", reaberto.titulo());
        assertNotNull(reaberto.dataAdicao());

        assertEquals(
                salvo.id(),
                repository.listarPorUsuario(USUARIO_1).getFirst().id());
    }

    @Test
    void deveGuardarConteudoNoLimiteESqlComoTexto()
            throws Exception {

        String inicio = "'); DROP TABLE documento; --";
        String original = inicio
                + "a".repeat(50_000 - inicio.length());

        var salvo = repository.salvar(
                USUARIO_1, "Título ' de teste", original);

        assertEquals(
                original,
                repository.buscarPorUsuario(USUARIO_1, salvo.id())
                        .orElseThrow().texto());

        assertEquals(1, repository.listarPorUsuario(USUARIO_1).size());
    }

    @Test
    void deveReutilizarCategoriaEListarMaisRecentesPrimeiro()
            throws Exception {

        var primeiro = repository.salvar(
                USUARIO_1, "Primeiro", "Um");

        var segundo = repository.salvar(
                USUARIO_1, "Segundo", "Dois");

        assertEquals(
                segundo.id(),
                repository.listarPorUsuario(USUARIO_1).get(0).id());

        assertEquals(
                primeiro.id(),
                repository.listarPorUsuario(USUARIO_1).get(1).id());

        assertEquals(1, contar("categoria"));
    }

    @Test
    void deveDesfazerCategoriaSeDocumentoNaoForGravado()
            throws Exception {

        try (var connection = dataSource.getConnection();
                var statement = connection.createStatement()) {

            statement.execute("""
                    ALTER TABLE documento
                    ADD CONSTRAINT rejeitar_titulo
                    CHECK (titulo <> 'Falha')
                    """);
        }

        assertThrows(SQLException.class,
                () -> repository.salvar(
                        USUARIO_1, "Falha", "Conteúdo"));

        assertEquals(0, contar("categoria"));
        assertEquals(0, contar("documento"));
    }

    @Test
    void deveSepararDocumentosDeCadaUsuario()
            throws Exception {

        var documentoUsuario1 = repository.salvar(
                USUARIO_1, "Privado", "Conteúdo do usuário 1");

        var documentoUsuario2 = repository.salvar(
                USUARIO_2, "Outro texto", "Conteúdo do usuário 2");

        assertEquals(1, repository.listarPorUsuario(USUARIO_1).size());
        assertEquals(1, repository.listarPorUsuario(USUARIO_2).size());

        assertEquals(
                documentoUsuario1.id(),
                repository.listarPorUsuario(USUARIO_1).getFirst().id());

        assertEquals(
                documentoUsuario2.id(),
                repository.listarPorUsuario(USUARIO_2).getFirst().id());

        assertTrue(repository.buscarPorUsuario(
                USUARIO_2, documentoUsuario1.id()).isEmpty());

        assertTrue(repository.buscarPorUsuario(
                USUARIO_1, documentoUsuario2.id()).isEmpty());

        assertTrue(repository.buscarPorUsuario(
                USUARIO_1, 999L).isEmpty());

        assertEquals(2, repository.listarTodos().size());
    }

    @ParameterizedTest
    @EnumSource(value = FormatoDocumento.class, names = {"PDF", "TXT"})
    void deveExcluirDocumentoImportadoESuaSessaoSomenteParaODono(FormatoDocumento formato)
            throws Exception {
        // Simula o registro que a importação cria após extrair o conteúdo.
        var documento = repository.salvar(
                USUARIO_1, "Arquivo", "Conteúdo", formato, "arquivo." + formato.name(), null);
        assertTrue(repository.definirLeitura(USUARIO_1, documento.id(), true));

        // Uma tentativa por outro usuário preserva o documento e a sessão de leitura.
        assertFalse(repository.removerPorUsuario(USUARIO_2, documento.id()));
        assertEquals(1, contar("documento"));
        assertEquals(1, contar("sessao_leitura"));

        // O dono remove o registro e os dados vinculados, sem deixar resultado na Biblioteca.
        assertTrue(repository.removerPorUsuario(USUARIO_1, documento.id()));
        assertTrue(repository.listarPorUsuario(USUARIO_1).isEmpty());
        assertEquals(0, contar("documento"));
        assertEquals(0, contar("sessao_leitura"));
        assertFalse(repository.removerPorUsuario(USUARIO_1, documento.id()));
    }

    private int contar(String tabela) throws SQLException {
        try (var connection = dataSource.getConnection();
                var statement = connection.createStatement();
                var result = statement.executeQuery(
                        "SELECT COUNT(*) FROM " + tabela)) {

            result.next();
            return result.getInt(1);
        }
    }
}
