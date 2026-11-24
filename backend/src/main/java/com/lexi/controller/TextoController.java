package com.lexi.controller;

import java.sql.SQLException;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.lexi.dto.TextoLivreRequest;
import com.lexi.dto.TextoLivreResponse;
import com.lexi.dto.TextoResumoResponse;
import com.lexi.repository.TextoRepository;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/textos")
public class TextoController {

    private final TextoRepository repository;

    public TextoController(TextoRepository repository) {
        this.repository = repository;
    }

    @PostMapping
    public ResponseEntity<TextoLivreResponse> receber(@Valid @RequestBody TextoLivreRequest request)
            throws SQLException {
        String titulo = request.titulo();
        if (titulo == null || titulo.isBlank()) {
            String inicio = request.texto().strip().lines().findFirst().orElse("Texto livre");
            titulo = inicio.substring(0, inicio.offsetByCodePoints(0,
                    Math.min(80, inicio.codePointCount(0, inicio.length()))));
        } else {
            titulo = titulo.strip();
        }
        TextoLivreResponse salvo = repository.salvar(titulo, request.texto());
        return ResponseEntity.created(java.net.URI.create("/api/textos/" + salvo.id())).body(salvo);
    }

    @GetMapping
    public List<TextoResumoResponse> listar() throws SQLException {
        return repository.listar();
    }

    @GetMapping("/{id}")
    public TextoLivreResponse buscar(@PathVariable long id) throws SQLException {
        return repository.buscar(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Texto não encontrado na Biblioteca."));
    }
}
