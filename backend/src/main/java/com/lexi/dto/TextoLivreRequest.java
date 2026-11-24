package com.lexi.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TextoLivreRequest(
        @NotBlank(message = "Digite um texto para continuar.")
        @Size(max = MAX_CARACTERES, message = "O texto deve ter no máximo 50000 caracteres.")
        String texto,
        @Size(max = 180, message = "O título deve ter no máximo 180 caracteres.")
        String titulo) {

    public static final int MAX_CARACTERES = 50_000;
}
