package com.lexi.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.lexi.dto.LoginRequest;
import com.lexi.dto.UsuarioResponse;
import com.lexi.entity.Usuario;
import com.lexi.exception.AutenticacaoException;
import com.lexi.repository.UsuarioRepository;

@Service
public class AutenticacaoService {
    private final UsuarioRepository usuarios;
    private final PasswordEncoder senhas;

    public AutenticacaoService(UsuarioRepository usuarios, PasswordEncoder senhas) {
        this.usuarios = usuarios;
        this.senhas = senhas;
    }

    public UsuarioResponse autenticar(LoginRequest request) {
        Usuario usuario = usuarios.buscarPorEmail(request.email()).orElseThrow(AutenticacaoException::new);
        if (usuario.getStatusConta() != Usuario.StatusConta.ATIVA
                || !senhas.matches(request.senha(), usuario.getHashSenha())) {
            throw new AutenticacaoException();
        }
        return UsuarioResponse.from(usuario);
    }

    public UsuarioResponse usuarioDaSessao(Long id) {
        Usuario usuario = usuarios.buscarPorId(id).orElseThrow(AutenticacaoException::new);
        if (usuario.getStatusConta() != Usuario.StatusConta.ATIVA) {
            throw new AutenticacaoException();
        }
        return UsuarioResponse.from(usuario);
    }
}
