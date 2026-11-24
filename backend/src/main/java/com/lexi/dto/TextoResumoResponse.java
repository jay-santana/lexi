package com.lexi.dto;

import java.time.LocalDateTime;

public record TextoResumoResponse(long id, String titulo, LocalDateTime dataAdicao) {
}
