package com.lexi.exception;

public class AcessoDadosException extends RuntimeException {

    public AcessoDadosException(Throwable causa) {
        super("Não foi possível acessar o banco de dados.", causa);
    }
}
