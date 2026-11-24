package com.lexi.dto;

import java.time.LocalDateTime;

import com.lexi.entity.Usuario;

public record UsuarioResponse(
        Long idUsuario,
        String nome,
        String email,
        Usuario.StatusConta statusConta,
        LocalDateTime dataCadastro) {

    public static UsuarioResponse from(Usuario usuario) {
        return new UsuarioResponse(usuario.getIdUsuario(), usuario.getNome(), usuario.getEmail(),
                usuario.getStatusConta(), usuario.getDataCadastro());
    }
}
