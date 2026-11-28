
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

import com.lexi.dto.TextoLivreResponse;
import com.lexi.dto.TextoResumoResponse;

@Repository
public class TextoRepository {

    private final DataSource dataSource;

    public TextoRepository(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    public TextoLivreResponse salvar(
            long idUsuario, String titulo, String texto) throws SQLException {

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
                             conteudo_textual, formato_original)
                        VALUES (?, ?, ?, ?, 'DIGITADO')
                        """, Statement.RETURN_GENERATED_KEYS)) {

                    statement.setLong(1, idUsuario);
                    statement.setLong(2, idCategoria);
                    statement.setString(3, titulo);
                    statement.setString(4, texto);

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

    // Consulta geral: retorna todos os documentos do repositório.
    public List<TextoResumoResponse> listarTodos() throws SQLException {
        return listar("SELECT id_documento, titulo, data_adicao FROM documento "
                + "ORDER BY data_adicao DESC, id_documento DESC");
    }

    // Consulta da Biblioteca: retorna somente documentos do usuário.
    public List<TextoResumoResponse> listarPorUsuario(long idUsuario)
            throws SQLException {

        List<TextoResumoResponse> textos = new ArrayList<>();

        try (Connection connection = dataSource.getConnection();
                PreparedStatement statement = connection.prepareStatement("""
                        SELECT id_documento, titulo, data_adicao
                        FROM documento
                        WHERE id_usuario = ?
                        ORDER BY data_adicao DESC, id_documento DESC
                        """)) {

            statement.setLong(1, idUsuario);

            try (ResultSet result = statement.executeQuery()) {
                while (result.next()) {
                    textos.add(new TextoResumoResponse(
                            result.getLong("id_documento"),
                            result.getString("titulo"),
                            result.getTimestamp("data_adicao").toLocalDateTime()));
                }
            }
        }

        return textos;
    }

    private List<TextoResumoResponse> listar(String sql) throws SQLException {
        List<TextoResumoResponse> textos = new ArrayList<>();

        try (Connection connection = dataSource.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql);
                ResultSet result = statement.executeQuery()) {

            while (result.next()) {
                textos.add(new TextoResumoResponse(
                        result.getLong("id_documento"),
                        result.getString("titulo"),
                        result.getTimestamp("data_adicao").toLocalDateTime()));
            }
        }

        return textos;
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
