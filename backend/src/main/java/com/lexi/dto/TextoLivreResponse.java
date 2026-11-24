package com.lexi.dto;

import java.time.LocalDateTime;

public record TextoLivreResponse(long id, String titulo, String texto, LocalDateTime dataAdicao) {
}
