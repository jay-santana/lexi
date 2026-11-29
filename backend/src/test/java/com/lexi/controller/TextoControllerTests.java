
package com.lexi.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.verifyNoInteractions;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import java.sql.SQLException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.test.context.bean.override.mockito.MockitoBean;

import com.lexi.repository.TextoRepository;
import com.lexi.dto.TextoLivreResponse;
import com.lexi.dto.TextoResumoResponse;
import com.lexi.service.TextoService;
import com.lexi.service.ImportacaoDocumentoService;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.context.annotation.Import;

@WebMvcTest(TextoController.class)
@Import({TextoService.class, ImportacaoDocumentoService.class})
class TextoControllerTests {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private TextoRepository repository;

    @BeforeEach
    void configurarRepositorio() throws Exception {
        when(repository.salvar(eq(1L), anyString(), anyString()))
                .thenAnswer(invocacao ->
                        new TextoLivreResponse(
                                42,
                                invocacao.getArgument(1),
                                invocacao.getArgument(2),
                                LocalDateTime.of(2026, 11, 22, 10, 0)));
    }

    @Test
    void devePreservarTextoOriginalIncluindoEspacosAcentosEQuebras() throws Exception {
        mockMvc.perform(post("/api/textos")
                .sessionAttr(AutenticacaoController.USUARIO_ID, 1L)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"texto\":\"  Ação e leitura 🔐\\n\\n  Segunda linha.  \"}"))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/api/textos/42"))
                .andExpect(jsonPath("$.texto").value("  Ação e leitura 🔐\n\n  Segunda linha.  "));
    }

    @ParameterizedTest
    @ValueSource(strings = {"{}", "{\"texto\":null}", "{\"texto\":\"\"}",
            "{\"texto\":\"   \\n\\t\"}"})
    void deveRecusarTextoVazio(String corpo) throws Exception {
        mockMvc.perform(post("/api/textos")
                .sessionAttr(AutenticacaoController.USUARIO_ID, 1L)
                .contentType(MediaType.APPLICATION_JSON)
                .content(corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").isNotEmpty());

        verifyNoInteractions(repository);
    }

    @Test
    void deveAceitarTextoNoLimite() throws Exception {
        String texto = "a".repeat(50_000);

        mockMvc.perform(post("/api/textos")
                .sessionAttr(AutenticacaoController.USUARIO_ID, 1L)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"texto\":\"" + texto + "\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.texto").value(texto));
    }

    @Test
    void deveRecusarTextoAcimaDoLimite() throws Exception {
        mockMvc.perform(post("/api/textos")
                .sessionAttr(AutenticacaoController.USUARIO_ID, 1L)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"texto\":\"" + "a".repeat(50_001) + "\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value(
                        "O texto deve ter no máximo 50000 caracteres."));
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "null", "{", "[]"})
    void deveRecusarJsonAusenteOuInvalido(String corpo) throws Exception {
        mockMvc.perform(post("/api/textos")
                .sessionAttr(AutenticacaoController.USUARIO_ID, 1L)
                .contentType(MediaType.APPLICATION_JSON)
                .content(corpo))
                .andExpect(status().isBadRequest());
    }

    @Test
    void deveAutorizarEnvioPelaInterfaceLocal() throws Exception {
        mockMvc.perform(options("/api/textos")
                .header("Origin", "http://localhost:5173")
                .header("Access-Control-Request-Method", "POST")
                .header("Access-Control-Request-Headers", "content-type"))
                .andExpect(status().isOk())
                .andExpect(header().string(
                        "Access-Control-Allow-Origin", "http://localhost:5173"));
    }

    @Test
    void deveRecusarOrigemNaoAutorizada() throws Exception {
        mockMvc.perform(options("/api/textos")
                .header("Origin", "https://origem-nao-autorizada.example")
                .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isForbidden());
    }

    @Test
    void deveListarSemCarregarConteudoDosDocumentos() throws Exception {
        when(repository.listarPorUsuario(1L))
                .thenReturn(List.of(new TextoResumoResponse(
                        42,
                        "Meu texto",
                        LocalDateTime.of(2026, 11, 22, 10, 0))));

        mockMvc.perform(get("/api/textos")
                .sessionAttr(AutenticacaoController.USUARIO_ID, 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(42))
                .andExpect(jsonPath("$[0].texto").doesNotExist());
    }

    @Test
    void deveBuscarTextoSalvoPeloId() throws Exception {
        when(repository.buscarPorUsuario(1L, 42L))
                .thenReturn(Optional.of(new TextoLivreResponse(
                        42,
                        "Meu título",
                        "  Conteúdo original.  ",
                        LocalDateTime.now())));

        mockMvc.perform(get("/api/textos/42")
                .sessionAttr(AutenticacaoController.USUARIO_ID, 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.texto").value("  Conteúdo original.  "));
    }

    @Test
    void deveRetornar404ParaTextoInexistente() throws Exception {
        when(repository.buscarPorUsuario(1L, 99L))
                .thenReturn(Optional.empty());

        mockMvc.perform(get("/api/textos/99")
                .sessionAttr(AutenticacaoController.USUARIO_ID, 1L))
                .andExpect(status().isNotFound());
    }

    @Test
    void deveGerarTituloQuandoNaoInformado() throws Exception {
        mockMvc.perform(post("/api/textos")
                .sessionAttr(AutenticacaoController.USUARIO_ID, 1L)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"texto\":\"  Primeira linha\\nSegunda linha  \"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.titulo").value("Primeira linha"));
    }

    @Test
    void deveAceitarTituloEscolhido() throws Exception {
        mockMvc.perform(post("/api/textos")
                .sessionAttr(AutenticacaoController.USUARIO_ID, 1L)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"texto\":\"Original\",\"titulo\":\"Meu título\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.titulo").value("Meu título"));
    }

    @Test
    void deveRecusarTituloAcimaDoLimite() throws Exception {
        mockMvc.perform(post("/api/textos")
                .sessionAttr(AutenticacaoController.USUARIO_ID, 1L)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"texto\":\"Original\",\"titulo\":\"" + "a".repeat(181) + "\"}"))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(repository);
    }

    @Test
    void deveInformarFalhaDeBancoSemExporSqlOuCredenciais() throws Exception {
        when(repository.salvar(eq(1L), anyString(), anyString()))
                .thenThrow(new SQLException("detalhe interno"));

        mockMvc.perform(post("/api/textos")
                .sessionAttr(AutenticacaoController.USUARIO_ID, 1L)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"texto\":\"Original\"}"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.detail").value(
                        "Não foi possível acessar a Biblioteca no banco de dados. Tente novamente."));
    }
}
