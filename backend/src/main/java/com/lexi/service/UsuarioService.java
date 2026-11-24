package com.lexi.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.lexi.dto.CadastroUsuarioRequest;
import com.lexi.dto.UsuarioResponse;
import com.lexi.entity.Usuario;
import com.lexi.exception.EmailJaCadastradoException;
import com.lexi.repository.UsuarioRepository;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public UsuarioResponse cadastrar(CadastroUsuarioRequest request) {
        if (usuarioRepository.existsByEmailIgnoreCase(request.email())) {
            throw new EmailJaCadastradoException();
        }

        Usuario usuario = new Usuario();
        usuario.setNome(request.nome());
        usuario.setEmail(request.email());
        usuario.setHashSenha(passwordEncoder.encode(request.senha()));

        return UsuarioResponse.from(usuarioRepository.salvar(usuario));
    }
}
