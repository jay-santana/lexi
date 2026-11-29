package com.lexi.dto;

import java.time.LocalDateTime;

public record TextoResumoResponse(long id, String titulo, LocalDateTime dataAdicao,
        boolean favorito, boolean lido) {
    public TextoResumoResponse(long id, String titulo, LocalDateTime dataAdicao) {
        this(id, titulo, dataAdicao, false, false);
    }
}
