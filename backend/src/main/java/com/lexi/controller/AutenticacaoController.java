package com.lexi.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import com.lexi.dto.LoginRequest;
import com.lexi.dto.UsuarioResponse;
import com.lexi.exception.AutenticacaoException;
import com.lexi.service.AutenticacaoService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")

public class AutenticacaoController {
    private static final String USUARIO_ID = "usuarioId";
    private final AutenticacaoService autenticacao;

    public AutenticacaoController(AutenticacaoService autenticacao) {
        this.autenticacao = autenticacao;
    }

    @PostMapping("/login")

    public UsuarioResponse login(@Valid @RequestBody LoginRequest dados, HttpServletRequest request) {

        UsuarioResponse usuario = autenticacao.autenticar(dados);
        HttpSession anterior = request.getSession(false);   

        if (anterior != null) anterior.invalidate();

        request.getSession(true).setAttribute(USUARIO_ID, usuario.idUsuario());

        return usuario;
    }

    @GetMapping("/sessao")
    public UsuarioResponse sessao(HttpServletRequest request) {
        HttpSession sessao = request.getSession(false);
        if (sessao == null || !(sessao.getAttribute(USUARIO_ID) instanceof Long id)) {
            throw new AutenticacaoException();
        }
        try {
            return autenticacao.usuarioDaSessao(id);
        } catch (AutenticacaoException exception) {
            sessao.invalidate();
            throw exception;
        }
    }

    @PostMapping("/logout")

    @ResponseStatus(HttpStatus.NO_CONTENT)

    public void logout(HttpServletRequest request) {

        HttpSession sessao = request.getSession(false);
        if (sessao != null) sessao.invalidate();
        
    }
}
