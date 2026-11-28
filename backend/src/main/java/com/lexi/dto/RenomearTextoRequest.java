package com.lexi.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RenomearTextoRequest(
        @NotBlank(message = "Informe o novo título.")
        @Size(max = 180, message = "O título deve ter no máximo 180 caracteres.")
        String titulo) {
}
