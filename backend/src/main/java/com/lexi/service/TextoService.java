
package com.lexi.service;

import java.sql.SQLException;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.lexi.dto.TextoLivreResponse;
import com.lexi.dto.TextoResumoResponse;
import com.lexi.repository.TextoRepository;

@Service
public class TextoService {

    private final TextoRepository repository;

    public TextoService(TextoRepository repository) {
        this.repository = repository;
    }

    public TextoLivreResponse salvar(
            long idUsuario, String tituloInformado, String texto)
            throws SQLException {

        String titulo = tituloInformado;

        if (titulo == null || titulo.isBlank()) {
            String inicio = texto.strip()
                    .lines()
                    .findFirst()
                    .orElse("Texto livre");

            int quantidadeCaracteres = Math.min(
                    80,
                    inicio.codePointCount(0, inicio.length()));

            titulo = inicio.substring(
                    0,
                    inicio.offsetByCodePoints(0, quantidadeCaracteres));

        } else {
            titulo = titulo.strip();
        }

        return repository.salvar(idUsuario, titulo, texto);
    }

    public List<TextoResumoResponse> listarTodos() throws SQLException {
        return repository.listarTodos();
    }

    public boolean renomear(long idUsuario, long idDocumento, String titulo) throws SQLException {
        return repository.renomearPorUsuario(idUsuario, idDocumento, titulo.strip());
    }

    public boolean definirFavorito(long idUsuario, long idDocumento, boolean favorito) throws SQLException {
        return repository.definirFavorito(idUsuario, idDocumento, favorito);
    }

    public boolean definirLeitura(long idUsuario, long idDocumento, boolean lido) throws SQLException {
        return repository.definirLeitura(idUsuario, idDocumento, lido);
    }

    public boolean remover(long idUsuario, long idDocumento) throws SQLException {
        return repository.removerPorUsuario(idUsuario, idDocumento);
    }

    public List<TextoResumoResponse> listarPorUsuario(long idUsuario)
            throws SQLException {
        return repository.listarPorUsuario(idUsuario);
    }

    public Optional<TextoLivreResponse> buscarPorUsuario(
        long idUsuario, long idDocumento) throws SQLException {

      return repository.buscarPorUsuario(idUsuario, idDocumento);
    }
}
