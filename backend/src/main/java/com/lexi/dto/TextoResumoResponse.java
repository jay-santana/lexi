package com.lexi.dto;

import java.time.LocalDateTime;

public record TextoResumoResponse(long id, String titulo, LocalDateTime dataAdicao,
        boolean favorito, boolean lido, boolean temArquivo) {
    public TextoResumoResponse(long id, String titulo, LocalDateTime dataAdicao,
            boolean favorito, boolean lido) {
        this(id, titulo, dataAdicao, favorito, lido, false);
    }

    public TextoResumoResponse(long id, String titulo, LocalDateTime dataAdicao, boolean temArquivo) {
        this(id, titulo, dataAdicao, false, false, temArquivo);
    }

    public TextoResumoResponse(long id, String titulo, LocalDateTime dataAdicao) {
        this(id, titulo, dataAdicao, false, false);
    }
}
