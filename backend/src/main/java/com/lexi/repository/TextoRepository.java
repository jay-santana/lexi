
package com.lexi.repository;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import javax.sql.DataSource;

import org.springframework.stereotype.Repository;

import com.lexi.dto.ArquivoDocumento;
import com.lexi.dto.TextoLivreResponse;
import com.lexi.dto.TextoResumoResponse;
import com.lexi.model.FormatoDocumento;

@Repository
public class TextoRepository {

    private static final String RESUMOS = """
            SELECT d.id_documento, d.titulo, d.data_adicao, d.favorito,
                   COALESCE(s.leitura_concluida, FALSE) AS lido,
                   d.arquivo_original IS NOT NULL AS tem_arquivo
            FROM documento d
            LEFT JOIN sessao_leitura s ON s.id_sessao = (
                SELECT MAX(sl.id_sessao) FROM sessao_leitura sl
                WHERE sl.id_documento = d.id_documento
            )
            """;
    private static final String ORDEM_DOCUMENTOS = " ORDER BY d.data_adicao DESC, d.id_documento DESC";

    private final DataSource dataSource;

    public TextoRepository(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    public TextoLivreResponse salvar(
            long idUsuario, String titulo, String texto) throws SQLException {
        return salvar(idUsuario, titulo, texto, FormatoDocumento.DIGITADO, null, null);
    }

    public TextoLivreResponse salvar(long idUsuario, String titulo, String texto,
            FormatoDocumento formato, String nomeArquivo, byte[] arquivoOriginal) throws SQLException {
        try (Connection connection = dataSource.getConnection()) {
            connection.setAutoCommit(false);

            try {
                try (PreparedStatement statement = connection.prepareStatement("""
                        INSERT INTO categoria (nome, descricao)
                        VALUES (?, ?)
                        ON DUPLICATE KEY UPDATE nome = nome
                        """)) {
                    statement.setString(1, "Textos livres");
                    statement.setString(2, "Textos digitados ou colados na Biblioteca");
                    statement.executeUpdate();
                }

                long idCategoria;

                try (PreparedStatement statement = connection.prepareStatement(
                        "SELECT id_categoria FROM categoria WHERE nome = ?")) {

                    statement.setString(1, "Textos livres");

                    try (ResultSet result = statement.executeQuery()) {
                        if (!result.next()) {
                            throw new SQLException("Categoria não encontrada.");
                        }

                        idCategoria = result.getLong("id_categoria");
                    }
                }

                long idDocumento;

                try (PreparedStatement statement = connection.prepareStatement("""
                        INSERT INTO documento
                            (id_usuario, id_categoria, titulo,
                             conteudo_textual, formato_original, nome_arquivo_original, arquivo_original)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                        """, Statement.RETURN_GENERATED_KEYS)) {

                    statement.setLong(1, idUsuario);
                    statement.setLong(2, idCategoria);
                    statement.setString(3, titulo);
                    statement.setString(4, texto);
                    statement.setString(5, formato.name());
                    statement.setString(6, nomeArquivo);
                    // O arquivo original e o texto extraído são salvos na mesma transação.
                    statement.setBytes(7, arquivoOriginal);

                    statement.executeUpdate();

                    try (ResultSet keys = statement.getGeneratedKeys()) {
                        if (!keys.next()) {
                            throw new SQLException("ID do documento não retornado.");
                        }

                        idDocumento = keys.getLong(1);
                    }
                }

                TextoLivreResponse documento = buscarPorUsuario(
                        connection, idUsuario, idDocumento)
                        .orElseThrow(() ->
                                new SQLException("Documento não encontrado após gravação."));

                connection.commit();
                return documento;

            } catch (SQLException exception) {
                try {
                    connection.rollback();
                } catch (SQLException rollbackException) {
                    exception.addSuppressed(rollbackException);
                }

                throw exception;
            }
        }
    }

    public boolean renomearPorUsuario(long idUsuario, long idDocumento, String titulo)
            throws SQLException {
        try (Connection connection = dataSource.getConnection();
                PreparedStatement update = connection.prepareStatement("""
                        UPDATE documento SET titulo = ?
                        WHERE id_documento = ? AND id_usuario = ?
                        """)) {
            update.setString(1, titulo);
            update.setLong(2, idDocumento);
            update.setLong(3, idUsuario);
            if (update.executeUpdate() > 0) {
                return true;
            }
            // Alguns drivers contam apenas linhas alteradas. Salvar o mesmo título também é válido.
            try (PreparedStatement consulta = connection.prepareStatement("""
                    SELECT id_documento FROM documento
                    WHERE id_documento = ? AND id_usuario = ? AND titulo = ?
                    """)) {
                consulta.setLong(1, idDocumento);
                consulta.setLong(2, idUsuario);
                consulta.setString(3, titulo);
                try (ResultSet resultado = consulta.executeQuery()) {
                    return resultado.next();
                }
            }
        }
    }

    public boolean definirFavorito(long idUsuario, long idDocumento, boolean favorito) throws SQLException {
        try (Connection connection = dataSource.getConnection();
                PreparedStatement update = connection.prepareStatement("""
                        UPDATE documento SET favorito = ?
                        WHERE id_documento = ? AND id_usuario = ?
                        """)) {
            update.setBoolean(1, favorito);
            update.setLong(2, idDocumento);
            update.setLong(3, idUsuario);
            return update.executeUpdate() > 0 || pertenceAoUsuario(connection, idUsuario, idDocumento, false);
        }
    }

    public boolean definirLeitura(long idUsuario, long idDocumento, boolean lido) throws SQLException {
        try (Connection connection = dataSource.getConnection()) {
            connection.setAutoCommit(false);
            try {
                if (!pertenceAoUsuario(connection, idUsuario, idDocumento, true)) {
                    connection.rollback();
                    return false;
                }
                atualizarSessaoDeLeitura(connection, idDocumento, lido);
                connection.commit();
                return true;
            } catch (SQLException exception) {
                try {
                    connection.rollback();
                } catch (SQLException rollbackException) {
                    exception.addSuppressed(rollbackException);
                }
                throw exception;
            }
        }
    }

    private void atualizarSessaoDeLeitura(Connection connection, long idDocumento, boolean lido)
            throws SQLException {
        Long idSessao;
        try (PreparedStatement consulta = connection.prepareStatement(
                "SELECT MAX(id_sessao) FROM sessao_leitura WHERE id_documento = ?")) {
            consulta.setLong(1, idDocumento);
            try (ResultSet resultado = consulta.executeQuery()) {
                resultado.next();
                idSessao = resultado.getObject(1, Long.class);
            }
        }
        if (idSessao != null) {
            try (PreparedStatement update = connection.prepareStatement(
                    "UPDATE sessao_leitura SET leitura_concluida = ? WHERE id_sessao = ?")) {
                update.setBoolean(1, lido);
                update.setLong(2, idSessao);
                update.executeUpdate();
            }
        } else if (lido) {
            try (PreparedStatement insert = connection.prepareStatement("""
                    INSERT INTO sessao_leitura (id_documento, fim_sessao, leitura_concluida)
                    VALUES (?, CURRENT_TIMESTAMP, TRUE)
                    """)) {
                insert.setLong(1, idDocumento);
                insert.executeUpdate();
            }
        }
    }

    private boolean pertenceAoUsuario(Connection connection, long idUsuario, long idDocumento,
            boolean bloquearLinha) throws SQLException {
        String sql = "SELECT id_documento FROM documento WHERE id_documento = ? AND id_usuario = ?";
        try (PreparedStatement consulta = connection.prepareStatement(bloquearLinha ? sql + " FOR UPDATE" : sql)) {
            consulta.setLong(1, idDocumento);
            consulta.setLong(2, idUsuario);
            try (ResultSet resultado = consulta.executeQuery()) {
                return resultado.next();
            }
        }
    }

    // O upload guarda o conteúdo extraído e o nome original nesta linha do banco.
    // A exclusão também remove os dados vinculados pelas chaves com ON DELETE CASCADE.
    public boolean removerPorUsuario(long idUsuario, long idDocumento) throws SQLException {
        try (Connection connection = dataSource.getConnection();
                PreparedStatement delete = connection.prepareStatement(
                        "DELETE FROM documento WHERE id_documento = ? AND id_usuario = ?")) {
            delete.setLong(1, idDocumento);
            delete.setLong(2, idUsuario);
            return delete.executeUpdate() > 0;
        }
    }

    // Consulta geral: retorna todos os documentos do repositório.
    public List<TextoResumoResponse> listarTodos() throws SQLException {
        return listar(RESUMOS + ORDEM_DOCUMENTOS, null);
    }

    // Consulta da Biblioteca: retorna somente documentos do usuário.
    public List<TextoResumoResponse> listarPorUsuario(long idUsuario)
            throws SQLException {
        return listar(RESUMOS + " WHERE d.id_usuario = ?" + ORDEM_DOCUMENTOS, idUsuario);
    }

    private List<TextoResumoResponse> listar(String sql, Long idUsuario) throws SQLException {
        List<TextoResumoResponse> textos = new ArrayList<>();

        try (Connection connection = dataSource.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql)) {
            if (idUsuario != null) {
                statement.setLong(1, idUsuario);
            }
            try (ResultSet result = statement.executeQuery()) {
                while (result.next()) {
                    textos.add(new TextoResumoResponse(
                            result.getLong("id_documento"),
                            result.getString("titulo"),
                            result.getTimestamp("data_adicao").toLocalDateTime(),
                            result.getBoolean("favorito"),
                            result.getBoolean("lido"),
                            result.getBoolean("tem_arquivo")));
                }
            }
        }

        return textos;
    }

    public Optional<ArquivoDocumento> buscarArquivoPorUsuario(long idUsuario, long idDocumento)
            throws SQLException {
        // A consulta filtra pelo dono antes de carregar os bytes do arquivo.
        try (Connection connection = dataSource.getConnection();
                PreparedStatement statement = connection.prepareStatement("""
                        SELECT nome_arquivo_original, formato_original, arquivo_original
                        FROM documento
                        WHERE id_documento = ? AND id_usuario = ? AND arquivo_original IS NOT NULL
                        """)) {
            statement.setLong(1, idDocumento);
            statement.setLong(2, idUsuario);

            try (ResultSet result = statement.executeQuery()) {
                if (!result.next()) {
                    return Optional.empty();
                }
                return Optional.of(new ArquivoDocumento(
                        result.getString("nome_arquivo_original"),
                        FormatoDocumento.valueOf(result.getString("formato_original")),
                        result.getBytes("arquivo_original")));
            }
        }
    }

    public Optional<TextoLivreResponse> buscarPorUsuario(
            long idUsuario, long idDocumento) throws SQLException {

        try (Connection connection = dataSource.getConnection()) {
            return buscarPorUsuario(connection, idUsuario, idDocumento);
        }
    }

    private Optional<TextoLivreResponse> buscarPorUsuario(
            Connection connection, long idUsuario, long idDocumento)
            throws SQLException {

        try (PreparedStatement statement = connection.prepareStatement("""
                SELECT id_documento, titulo, conteudo_textual, data_adicao
                FROM documento
                WHERE id_documento = ? AND id_usuario = ?
                """)) {

            statement.setLong(1, idDocumento);
            statement.setLong(2, idUsuario);

            try (ResultSet result = statement.executeQuery()) {
                if (!result.next()) {
                    return Optional.empty();
                }

                return Optional.of(new TextoLivreResponse(
                        result.getLong("id_documento"),
                        result.getString("titulo"),
                        result.getString("conteudo_textual"),
                        result.getTimestamp("data_adicao").toLocalDateTime()));
            }
        }
    }
}
