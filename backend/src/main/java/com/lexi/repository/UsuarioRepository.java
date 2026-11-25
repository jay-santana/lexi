package com.lexi.repository;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;

import javax.sql.DataSource;

import com.lexi.entity.Usuario;
import com.lexi.exception.AcessoDadosException;
import com.lexi.exception.EmailJaCadastradoException;

public class UsuarioRepository {

    private static final String EMAIL_EXISTE = """
            SELECT 1 FROM usuario WHERE LOWER(email) = LOWER(?) LIMIT 1
            """;

    private static final String INSERIR = """
            INSERT INTO usuario (nome, email, hash_senha) VALUES (?, ?, ?)
            """;

    private static final String BUSCAR_POR_ID = """
            SELECT id_usuario, nome, email, hash_senha, status_conta, data_cadastro,
                   data_exclusao, fonte_tipografica, tema_visual, velocidade_audio, mascara_foco_ativa
            FROM usuario WHERE id_usuario = ?
            """;

    private final DataSource dataSource;

    public UsuarioRepository(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    public boolean existsByEmailIgnoreCase(String email) {
        try (Connection conexao = dataSource.getConnection();
                PreparedStatement comando = conexao.prepareStatement(EMAIL_EXISTE)) {
            comando.setString(1, email);
            try (ResultSet resultado = comando.executeQuery()) {
                return resultado.next();
            }
        } catch (SQLException exception) {
            throw new AcessoDadosException(exception);
        }
    }

    public java.util.Optional<Usuario> buscarPorEmail(String email) {
        String sql = "SELECT id_usuario FROM usuario WHERE LOWER(email) = LOWER(?) LIMIT 1";
        try (Connection conexao = dataSource.getConnection();
                PreparedStatement comando = conexao.prepareStatement(sql)) {
            comando.setString(1, email);
            try (ResultSet resultado = comando.executeQuery()) {
                return resultado.next() ? java.util.Optional.of(buscarPorId(conexao, resultado.getLong(1)))
                        : java.util.Optional.empty();
            }
        } catch (SQLException exception) {
            throw new AcessoDadosException(exception);
        }
    }

    public java.util.Optional<Usuario> buscarPorId(long id) {
        try (Connection conexao = dataSource.getConnection();
                PreparedStatement comando = conexao.prepareStatement("SELECT 1 FROM usuario WHERE id_usuario = ?")) {
            comando.setLong(1, id);
            try (ResultSet resultado = comando.executeQuery()) {
                return resultado.next() ? java.util.Optional.of(buscarPorId(conexao, id)) : java.util.Optional.empty();
            }
        } catch (SQLException exception) {
            throw new AcessoDadosException(exception);
        }
    }

    public Usuario salvar(Usuario usuario) {
        try (Connection conexao = dataSource.getConnection()) {
            conexao.setAutoCommit(false);
            try {
                long id = inserir(conexao, usuario);
                Usuario salvo = buscarPorId(conexao, id);
                conexao.commit();
                return salvo;
            } catch (SQLException exception) {
                try {
                    conexao.rollback();
                } catch (SQLException falhaRollback) {
                    exception.addSuppressed(falhaRollback);
                }
                throw exception;
            }
        } catch (SQLException exception) {
            // MySQL: erro 1062; H2: SQLState 23505. Ambos indicam chave única duplicada.
            if (exception.getErrorCode() == 1062 || "23505".equals(exception.getSQLState())) {
                throw new EmailJaCadastradoException();
            }
            throw new AcessoDadosException(exception);
        }
    }

    private long inserir(Connection conexao, Usuario usuario) throws SQLException {
        try (PreparedStatement comando = conexao.prepareStatement(INSERIR, Statement.RETURN_GENERATED_KEYS)) {
            comando.setString(1, usuario.getNome());
            comando.setString(2, usuario.getEmail());
            comando.setString(3, usuario.getHashSenha());
            comando.executeUpdate();

            try (ResultSet chaves = comando.getGeneratedKeys()) {
                if (!chaves.next()) {
                    throw new SQLException("O banco não retornou o identificador do usuário.");
                }
                return chaves.getLong(1);
            }
        }
    }

    private Usuario buscarPorId(Connection conexao, long id) throws SQLException {
        try (PreparedStatement comando = conexao.prepareStatement(BUSCAR_POR_ID)) {
            comando.setLong(1, id);
            try (ResultSet resultado = comando.executeQuery()) {
                if (!resultado.next()) {
                    throw new SQLException("O usuário cadastrado não foi encontrado.");
                }

                Usuario usuario = new Usuario();
                usuario.setIdUsuario(resultado.getLong("id_usuario"));
                usuario.setNome(resultado.getString("nome"));
                usuario.setEmail(resultado.getString("email"));
                usuario.setHashSenha(resultado.getString("hash_senha"));
                usuario.setStatusConta(Usuario.StatusConta.valueOf(resultado.getString("status_conta")));
                usuario.setDataCadastro(resultado.getTimestamp("data_cadastro").toLocalDateTime());
                var dataExclusao = resultado.getTimestamp("data_exclusao");
                usuario.setDataExclusao(dataExclusao == null ? null : dataExclusao.toLocalDateTime());
                usuario.setFonteTipografica(resultado.getString("fonte_tipografica"));
                usuario.setTemaVisual(resultado.getString("tema_visual"));
                usuario.setVelocidadeAudio(resultado.getBigDecimal("velocidade_audio"));
                usuario.setMascaraFocoAtiva(resultado.getBoolean("mascara_foco_ativa"));
                return usuario;
            }
        }
    }
}
