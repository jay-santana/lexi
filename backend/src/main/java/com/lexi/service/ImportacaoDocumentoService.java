package com.lexi.service;

import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.sql.SQLException;
import java.util.Locale;
import java.util.Optional;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.lexi.dto.ArquivoDocumento;
import com.lexi.dto.TextoLivreResponse;
import com.lexi.model.FormatoDocumento;
import com.lexi.repository.TextoRepository;

@Service
public class ImportacaoDocumentoService {
    private final TextoRepository repository;

    public ImportacaoDocumentoService(TextoRepository repository) {
        this.repository = repository;
    }

    public TextoLivreResponse importar(long idUsuario, MultipartFile arquivo) throws SQLException {
        String caminho = arquivo.getOriginalFilename();
        if (arquivo.isEmpty() || caminho == null) {
            throw invalido("Selecione um arquivo com conteúdo.");
        }

        String nome = caminho.replace('\\', '/');
        nome = nome.substring(nome.lastIndexOf('/') + 1).replaceAll("[\\p{Cntrl}]", "_");
        int ponto = nome.lastIndexOf('.');
        String extensao = ponto < 0 ? "" : nome.substring(ponto + 1).toLowerCase(Locale.ROOT);
        FormatoDocumento formato = switch (extensao) {
            case "txt" -> FormatoDocumento.TXT;
            case "pdf" -> FormatoDocumento.PDF;
            default -> throw invalido("Envie um arquivo TXT ou PDF pesquisável.");
        };

        String texto;
        byte[] dados;
        try {
            dados = arquivo.getBytes();
            texto = switch (formato) {
                case TXT -> lerTxt(dados);
                case PDF -> lerPdf(dados);
                case DIGITADO -> throw new IllegalStateException("Formato de arquivo inválido.");
            };
        } catch (IOException exception) {
            throw invalido(formato == FormatoDocumento.TXT
                    ? "Não foi possível ler o TXT. Salve o arquivo como UTF-8 e tente novamente."
                    : "Não foi possível ler o PDF. Confira se ele abre e se está sem senha.");
        }
        if (texto.isBlank()) {
            throw invalido("O arquivo não contém texto selecionável para salvar.");
        }

        String titulo = nome.substring(0, ponto).strip();
        return repository.salvar(idUsuario, limitar(titulo.isEmpty() ? "Documento" : titulo, 180),
                texto, formato, limitar(nome, 255), dados);
    }

    public Optional<ArquivoDocumento> buscarArquivoPorUsuario(long idUsuario, long idDocumento)
            throws SQLException {
        return repository.buscarArquivoPorUsuario(idUsuario, idDocumento);
    }

    private String lerTxt(byte[] dados) throws IOException {
        String texto = StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(dados)).toString();
        return texto.startsWith("\uFEFF") ? texto.substring(1) : texto;
    }

    private String lerPdf(byte[] dados) throws IOException {
        try (var documento = Loader.loadPDF(dados)) {
            if (!documento.getCurrentAccessPermission().canExtractContent()) {
                throw invalido("Este PDF não permite extrair texto.");
            }
            return new PDFTextStripper().getText(documento);
        }
    }

    private String limitar(String texto, int maximo) {
        int tamanho = Math.min(texto.codePointCount(0, texto.length()), maximo);
        return texto.substring(0, texto.offsetByCodePoints(0, tamanho));
    }

    private ResponseStatusException invalido(String mensagem) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, mensagem);
    }
}
