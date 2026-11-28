
package com.lexi.controller;

import java.sql.SQLException;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.lexi.dto.TextoLivreRequest;
import com.lexi.dto.TextoLivreResponse;
import com.lexi.dto.TextoResumoResponse;
import com.lexi.service.TextoService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/textos")
public class TextoController {

    private final TextoService textoService;

    public TextoController(TextoService textoService) {
        this.textoService = textoService;
    }

    @PostMapping
    public ResponseEntity<TextoLivreResponse> receber(
            @RequestAttribute("idUsuario") long idUsuario,
            @Valid @RequestBody TextoLivreRequest request)
            throws SQLException {

        TextoLivreResponse salvo = textoService.salvar(
                idUsuario,
                request.titulo(),
                request.texto());

        return ResponseEntity
                .created(java.net.URI.create("/api/textos/" + salvo.id()))
                .body(salvo);
    }

    @GetMapping
    public List<TextoResumoResponse> listar(
            @RequestAttribute("idUsuario") long idUsuario)
            throws SQLException {

        return textoService.listarPorUsuario(idUsuario);
    }

    @GetMapping("/{id}")
    public TextoLivreResponse buscar(
            @RequestAttribute("idUsuario") long idUsuario,
            @PathVariable long id) throws SQLException {

        return textoService.buscarPorUsuario(idUsuario, id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Texto não encontrado na Biblioteca."));
    }
}
