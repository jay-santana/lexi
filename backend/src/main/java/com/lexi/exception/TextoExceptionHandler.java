package com.lexi.exception;

import java.sql.SQLException;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.lexi.controller.TextoController;

@RestControllerAdvice(assignableTypes = TextoController.class)
public class TextoExceptionHandler {

    @ExceptionHandler(SQLException.class)
    public ProblemDetail tratarBanco() {
        return ProblemDetail.forStatusAndDetail(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Não foi possível acessar a Biblioteca no banco de dados. Tente novamente.");
    }
}