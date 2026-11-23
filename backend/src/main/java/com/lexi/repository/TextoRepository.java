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

    public TextoLivreResponse salvar(String titulo, String texto) throws SQLException {
        try (Connection connection = dataSource.getConnection()) {
            connection.setAutoCommit(false);
            try {
                // A categoria e o documento são gravados na mesma transação.
                try (PreparedStatement statement = connection.prepareStatement("""
                        INSERT INTO categoria (nome, descricao)
                        VALUES (?, ?)
                        ON DUPLICATE KEY UPDATE nome = nome
                        """)) {
                    statement.setString(1, "Textos livres");
                    statement.setString(2, "Textos digitados ou colados na Biblioteca");
                    statement.executeUpdate();
                }
                long categoria;
                try (PreparedStatement statement = connection.prepareStatement(
                        "SELECT id_categoria FROM categoria WHERE nome = ?")) {
                    statement.setString(1, "Textos livres");
                    try (ResultSet result = statement.executeQuery()) {
                        if (!result.next()) throw new SQLException("Categoria não encontrada.");
                        categoria = result.getLong("id_categoria");
                    }
                }
                long id;
                try (PreparedStatement statement = connection.prepareStatement("""
                        INSERT INTO documento
                            (id_categoria, titulo, conteudo_textual, formato_original)
                        VALUES (?, ?, ?, 'DIGITADO')
                        """, Statement.RETURN_GENERATED_KEYS)) {
                    statement.setLong(1, categoria);
                    statement.setString(2, titulo);
                    statement.setString(3, texto);
                    statement.executeUpdate();
                    try (ResultSet keys = statement.getGeneratedKeys()) {
                        if (!keys.next()) throw new SQLException("ID do documento não retornado.");
                        id = keys.getLong(1);
                    }
                }
                TextoLivreResponse documento = buscar(connection, id)
                        .orElseThrow(() -> new SQLException("Documento não encontrado após gravação."));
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

    public List<TextoResumoResponse> listar() throws SQLException {
        List<TextoResumoResponse> textos = new ArrayList<>();
        try (Connection connection = dataSource.getConnection();
                PreparedStatement statement = connection.prepareStatement("""
                        SELECT id_documento, titulo, data_adicao FROM documento
                        WHERE id_usuario IS NULL AND formato_original = 'DIGITADO'
                        ORDER BY data_adicao DESC, id_documento DESC
                        """);
                ResultSet result = statement.executeQuery()) {
            while (result.next()) {
                textos.add(new TextoResumoResponse(result.getLong("id_documento"),
                        result.getString("titulo"), result.getTimestamp("data_adicao").toLocalDateTime()));
            }
        }
        return textos;
    }

    public Optional<TextoLivreResponse> buscar(long id) throws SQLException {
        try (Connection connection = dataSource.getConnection()) {
            return buscar(connection, id);
        }
    }

    private Optional<TextoLivreResponse> buscar(Connection connection, long id) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement("""
                SELECT id_documento, titulo, conteudo_textual, data_adicao FROM documento
                WHERE id_documento = ? AND id_usuario IS NULL AND formato_original = 'DIGITADO'
                """)) {
            statement.setLong(1, id);
            try (ResultSet result = statement.executeQuery()) {
                if (!result.next()) return Optional.empty();
                return Optional.of(new TextoLivreResponse(result.getLong("id_documento"),
                        result.getString("titulo"), result.getString("conteudo_textual"),
                        result.getTimestamp("data_adicao").toLocalDateTime()));
            }
        }
    }
}
