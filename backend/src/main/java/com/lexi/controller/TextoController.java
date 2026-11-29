
package com.lexi.controller;

import java.nio.charset.StandardCharsets;
import java.sql.SQLException;
import java.util.List;

import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.SessionAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.multipart.MultipartFile;

import com.lexi.dto.TextoLivreRequest;
import com.lexi.dto.TextoLivreResponse;
import com.lexi.dto.TextoResumoResponse;
import com.lexi.dto.RenomearTextoRequest;
import com.lexi.dto.EstadoDocumentoRequest;
import com.lexi.model.FormatoDocumento;
import com.lexi.service.TextoService;
import com.lexi.service.ImportacaoDocumentoService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/textos")
public class TextoController {

    private final TextoService textoService;
    private final ImportacaoDocumentoService importacao;

    public TextoController(TextoService textoService, ImportacaoDocumentoService importacao) {
        this.textoService = textoService;
        this.importacao = importacao;
    }

    @PostMapping
    public ResponseEntity<TextoLivreResponse> receber(
            @SessionAttribute(value = AutenticacaoController.USUARIO_ID, required = false) Long idUsuario,
            @Valid @RequestBody TextoLivreRequest request)
            throws SQLException {

        TextoLivreResponse salvo = textoService.salvar(
                exigirSessao(idUsuario),
                request.titulo(),
                request.texto());

        return ResponseEntity
                .created(java.net.URI.create("/api/textos/" + salvo.id()))
                .body(salvo);
    }

    @GetMapping
    public List<TextoResumoResponse> listar(
            @SessionAttribute(value = AutenticacaoController.USUARIO_ID, required = false) Long idUsuario)
            throws SQLException {

        return textoService.listarPorUsuario(exigirSessao(idUsuario));
    }

    @PostMapping(path = "/arquivos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<TextoResumoResponse> importar(
            @SessionAttribute(value = AutenticacaoController.USUARIO_ID, required = false) Long idUsuario,
            @RequestParam("arquivo") MultipartFile arquivo) throws SQLException {
        long usuario = exigirSessao(idUsuario);
        TextoLivreResponse salvo = importacao.importar(usuario, arquivo);
        return ResponseEntity.created(java.net.URI.create("/api/textos/" + salvo.id()))
                .body(new TextoResumoResponse(salvo.id(), salvo.titulo(), salvo.dataAdicao(), true));
    }

    @GetMapping("/{id}/arquivo")
    public ResponseEntity<byte[]> baixarArquivo(
            @SessionAttribute(value = AutenticacaoController.USUARIO_ID, required = false) Long idUsuario,
            @PathVariable long id) throws SQLException {
        var arquivo = importacao.buscarArquivoPorUsuario(exigirSessao(idUsuario), id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Arquivo não encontrado na Biblioteca."));
        MediaType tipo = arquivo.formato() == FormatoDocumento.PDF
                ? MediaType.APPLICATION_PDF
                : new MediaType("text", "plain", StandardCharsets.UTF_8);

        // Envia o original como anexo e evita que o navegador armazene uma cópia em cache.
        return ResponseEntity.ok()
                .contentType(tipo)
                .cacheControl(CacheControl.noStore())
                .header("X-Content-Type-Options", "nosniff")
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment()
                        .filename(arquivo.nome(), StandardCharsets.UTF_8).build().toString())
                .body(arquivo.dados());
    }

    @GetMapping("/{id}")
    public TextoLivreResponse buscar(
            @SessionAttribute(value = AutenticacaoController.USUARIO_ID, required = false) Long idUsuario,
            @PathVariable long id) throws SQLException {

        return textoService.buscarPorUsuario(exigirSessao(idUsuario), id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Texto não encontrado na Biblioteca."));
    }

    @PutMapping("/{id}/titulo")
    public ResponseEntity<Void> renomear(
            @SessionAttribute(value = AutenticacaoController.USUARIO_ID, required = false) Long idUsuario,
            @PathVariable long id,
            @Valid @RequestBody RenomearTextoRequest request) throws SQLException {
        return resultadoAlteracao(textoService.renomear(exigirSessao(idUsuario), id, request.titulo()));
    }

    @PutMapping("/{id}/favorito")
    public ResponseEntity<Void> definirFavorito(
            @SessionAttribute(value = AutenticacaoController.USUARIO_ID, required = false) Long idUsuario,
            @PathVariable long id,
            @Valid @RequestBody EstadoDocumentoRequest request) throws SQLException {
        return resultadoAlteracao(textoService.definirFavorito(exigirSessao(idUsuario), id, request.ativo()));
    }

    @PutMapping("/{id}/leitura")
    public ResponseEntity<Void> definirLeitura(
            @SessionAttribute(value = AutenticacaoController.USUARIO_ID, required = false) Long idUsuario,
            @PathVariable long id,
            @Valid @RequestBody EstadoDocumentoRequest request) throws SQLException {
        return resultadoAlteracao(textoService.definirLeitura(exigirSessao(idUsuario), id, request.ativo()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(
            @SessionAttribute(value = AutenticacaoController.USUARIO_ID, required = false) Long idUsuario,
            @PathVariable long id) throws SQLException {
        return resultadoAlteracao(textoService.remover(exigirSessao(idUsuario), id));
    }

    private ResponseEntity<Void> resultadoAlteracao(boolean encontrado) {
        if (!encontrado) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Texto não encontrado na Biblioteca.");
        }
        return ResponseEntity.noContent().build();
    }

    private long exigirSessao(Long idUsuario) {
        if (idUsuario == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Entre para acessar sua Biblioteca.");
        }
        return idUsuario;
    }
}
