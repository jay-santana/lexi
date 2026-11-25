package com.lexi.exception;

public class AutenticacaoException extends RuntimeException {
    public AutenticacaoException() {
        super("Credenciais inválidas ou sessão não autenticada.");
    }
}
