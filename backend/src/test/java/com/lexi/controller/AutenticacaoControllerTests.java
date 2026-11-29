package com.lexi.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import javax.sql.DataSource;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class AutenticacaoControllerTests {
    @Autowired MockMvc mvc;
    @Autowired DataSource dataSource;

    @AfterEach void limparDocumentosDeTeste() throws Exception {
        try (var c = dataSource.getConnection(); var sql = c.createStatement()) {
            sql.executeUpdate("DELETE FROM documento");
        }
    }
    @BeforeEach void preparar() throws Exception {
        try (var c = dataSource.getConnection(); var sql = c.createStatement()) { sql.executeUpdate("DELETE FROM usuario"); }
        mvc.perform(post("/api/usuarios").contentType(MediaType.APPLICATION_JSON)
                .content("{\"nome\":\"Ana\",\"email\":\"ana@exemplo.com\",\"senha\":\"Senha123!\"}"))
                .andExpect(status().isCreated());
    }
    @Test void loginSessaoELogout() throws Exception {
        var resultado = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\" ANA@EXEMPLO.COM \",\"senha\":\"Senha123!\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.email").value("ana@exemplo.com"))
                .andExpect(jsonPath("$.hashSenha").doesNotExist()).andReturn();
        var sessao = (MockHttpSession) resultado.getRequest().getSession(false);
        assertThat(sessao).isNotNull();
        mvc.perform(get("/api/auth/sessao").session(sessao)).andExpect(status().isOk());
        mvc.perform(post("/api/auth/logout").session(sessao)).andExpect(status().isNoContent());
        assertThat(sessao.isInvalid()).isTrue();
        mvc.perform(get("/api/auth/sessao")).andExpect(status().isUnauthorized());
    }
    @Test void rejeitaCredenciaisEContaExcluida() throws Exception {
        for (String corpo : new String[]{"{\"email\":\"ana@exemplo.com\",\"senha\":\"errada\"}",
                "{\"email\":\"ausente@exemplo.com\",\"senha\":\"Senha123!\"}"}) {
            mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(corpo))
                    .andExpect(status().isUnauthorized());
        }
        try (var c = dataSource.getConnection(); var sql = c.createStatement()) { sql.executeUpdate("UPDATE usuario SET status_conta = 'EXCLUIDA'"); }
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"ana@exemplo.com\",\"senha\":\"Senha123!\"}"))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest());
    }

    @Test void renomeiaDocumentoNaBibliotecaSemModificarConteudo() throws Exception {
        var login = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"ana@exemplo.com\",\"senha\":\"Senha123!\"}"))
                .andExpect(status().isOk()).andReturn();
        var sessao = (MockHttpSession) login.getRequest().getSession(false);
        var salvo = mvc.perform(post("/api/textos").session(sessao).contentType(MediaType.APPLICATION_JSON)
                .content("{\"texto\":\"  Conteúdo original.  \"}"))
                .andExpect(status().isCreated()).andReturn();
        String documento = salvo.getResponse().getHeader("Location");

        mvc.perform(options(documento + "/titulo")
                .header("Origin", "http://localhost:5173")
                .header("Access-Control-Request-Method", "PUT")
                .header("Access-Control-Request-Headers", "content-type"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Credentials", "true"));

        mvc.perform(put(documento + "/titulo").contentType(MediaType.APPLICATION_JSON)
                .content("{\"titulo\":\"Novo título\"}")).andExpect(status().isUnauthorized());
        mvc.perform(put(documento + "/titulo")
                .sessionAttr(AutenticacaoController.USUARIO_ID, Long.MAX_VALUE)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"titulo\":\"Novo título\"}")).andExpect(status().isNotFound());
        mvc.perform(put(documento + "/titulo").session(sessao).contentType(MediaType.APPLICATION_JSON)
                .content("{\"titulo\":\"  \"}")).andExpect(status().isBadRequest());
        mvc.perform(put(documento + "/titulo").session(sessao).contentType(MediaType.APPLICATION_JSON)
                .content("{\"titulo\":\"Novo título\"}")).andExpect(status().isNoContent());
        mvc.perform(get("/api/textos").session(sessao))
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].titulo").value("Novo título"));
        mvc.perform(get(documento).session(sessao))
                .andExpect(status().isOk()).andExpect(jsonPath("$.texto").value("  Conteúdo original.  "));
    }

    @Test void menuDoDocumentoPersisteFavoritoLeituraERemocaoDaConta() throws Exception {
        var login = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"ana@exemplo.com\",\"senha\":\"Senha123!\"}"))
                .andExpect(status().isOk()).andReturn();
        var sessao = (MockHttpSession) login.getRequest().getSession(false);
        var salvo = mvc.perform(post("/api/textos").session(sessao).contentType(MediaType.APPLICATION_JSON)
                .content("{\"texto\":\"Conteúdo do documento\"}"))
                .andExpect(status().isCreated()).andReturn();
        String documento = salvo.getResponse().getHeader("Location");

        for (String acao : new String[]{"/favorito", "/leitura"}) {
            mvc.perform(put(documento + acao).sessionAttr(AutenticacaoController.USUARIO_ID, Long.MAX_VALUE)
                    .contentType(MediaType.APPLICATION_JSON).content("{\"ativo\":true}"))
                    .andExpect(status().isNotFound());
            mvc.perform(put(documento + acao).session(sessao)
                    .contentType(MediaType.APPLICATION_JSON).content("{\"ativo\":true}"))
                    .andExpect(status().isNoContent());
        }
        mvc.perform(get("/api/textos").session(sessao)).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].favorito").value(true)).andExpect(jsonPath("$[0].lido").value(true));

        for (String acao : new String[]{"/favorito", "/leitura"}) {
            mvc.perform(put(documento + acao).session(sessao)
                    .contentType(MediaType.APPLICATION_JSON).content("{\"ativo\":false}"))
                    .andExpect(status().isNoContent());
        }
        mvc.perform(get("/api/textos").session(sessao)).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].favorito").value(false)).andExpect(jsonPath("$[0].lido").value(false));
        mvc.perform(delete(documento).sessionAttr(AutenticacaoController.USUARIO_ID, Long.MAX_VALUE))
                .andExpect(status().isNotFound());
        mvc.perform(delete(documento).session(sessao)).andExpect(status().isNoContent());
        mvc.perform(get("/api/textos").session(sessao)).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test void importaTxtEPdfParaABibliotecaDaConta() throws Exception {
        var login = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"ana@exemplo.com\",\"senha\":\"Senha123!\"}"))
                .andExpect(status().isOk()).andReturn();
        var sessao = (MockHttpSession) login.getRequest().getSession(false);
        String original = "Conteúdo original do TXT.\nSegunda linha.";
        var txt = new MockMultipartFile("arquivo", "Meu texto.txt", "text/plain",
                original.getBytes(StandardCharsets.UTF_8));
        mvc.perform(multipart("/api/textos/arquivos").file(txt))
                .andExpect(status().isUnauthorized());
        var salvo = mvc.perform(multipart("/api/textos/arquivos").file(txt).session(sessao))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.titulo").value("Meu texto")).andReturn();
        mvc.perform(get(salvo.getResponse().getHeader("Location")).session(sessao))
                .andExpect(status().isOk()).andExpect(jsonPath("$.texto").value(original));

        byte[] pdf;
        try (var documento = new PDDocument(); var saida = new ByteArrayOutputStream()) {
            var pagina = new PDPage();
            documento.addPage(pagina);
            try (var conteudo = new PDPageContentStream(documento, pagina)) {
                conteudo.beginText();
                conteudo.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                conteudo.newLineAtOffset(20, 700);
                conteudo.showText("Texto pesquisavel do PDF.");
                conteudo.endText();
            }
            documento.save(saida);
            pdf = saida.toByteArray();
        }
        var arquivoPdf = new MockMultipartFile("arquivo", "Minha leitura.pdf", "application/pdf", pdf);
        var salvoPdf = mvc.perform(multipart("/api/textos/arquivos").file(arquivoPdf).session(sessao))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.titulo").value("Minha leitura")).andReturn();
        mvc.perform(get(salvoPdf.getResponse().getHeader("Location")).session(sessao))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.texto").value(org.hamcrest.Matchers.containsString("Texto pesquisavel do PDF.")));
        var invalido = new MockMultipartFile("arquivo", "Invalido.pdf", "application/pdf", new byte[] { 1, 2, 3 });
        mvc.perform(multipart("/api/textos/arquivos").file(invalido).session(sessao))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/textos").session(sessao))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(2));
    }
}
