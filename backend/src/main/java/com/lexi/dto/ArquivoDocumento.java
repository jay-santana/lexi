package com.lexi.dto;

import com.lexi.model.FormatoDocumento;

public record ArquivoDocumento(String nome, FormatoDocumento formato, byte[] dados) {
}
