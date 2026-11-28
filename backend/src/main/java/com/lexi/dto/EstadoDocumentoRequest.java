package com.lexi.dto;

import jakarta.validation.constraints.NotNull;

public record EstadoDocumentoRequest(@NotNull Boolean ativo) {
}
