
package com.lexi.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class Usuario {

    private Long idUsuario;

    private String nome;

    private String email;

    private String hashSenha;

    private StatusConta statusConta = StatusConta.ATIVA;

    private LocalDateTime dataCadastro;

    private LocalDateTime dataExclusao;

    private String fonteTipografica = "Lexend";

    private String temaVisual = "CREME";

    private BigDecimal velocidadeAudio = new BigDecimal("1.00");

    private Boolean mascaraFocoAtiva = false;

    public enum StatusConta {
        ATIVA,
        EXCLUIDA
    }

    public Usuario() {
    }

    // Getters e setters

    public Long getIdUsuario() {
        return idUsuario;
    }

    public void setIdUsuario(Long idUsuario) {
        this.idUsuario = idUsuario;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getHashSenha() {
        return hashSenha;
    }

    public void setHashSenha(String hashSenha) {
        this.hashSenha = hashSenha;
    }

    public StatusConta getStatusConta() {
        return statusConta;
    }

    public void setStatusConta(StatusConta statusConta) {
        this.statusConta = statusConta;
    }

    public LocalDateTime getDataCadastro() {
        return dataCadastro;
    }

    public void setDataCadastro(LocalDateTime dataCadastro) {
        this.dataCadastro = dataCadastro;
    }

    public LocalDateTime getDataExclusao() {
        return dataExclusao;
    }

    public void setDataExclusao(LocalDateTime dataExclusao) {
        this.dataExclusao = dataExclusao;
    }

    public String getFonteTipografica() {
        return fonteTipografica;
    }

    public void setFonteTipografica(String fonteTipografica) {
        this.fonteTipografica = fonteTipografica;
    }

    public String getTemaVisual() {
        return temaVisual;
    }

    public void setTemaVisual(String temaVisual) {
        this.temaVisual = temaVisual;
    }

    public BigDecimal getVelocidadeAudio() {
        return velocidadeAudio;
    }

    public void setVelocidadeAudio(BigDecimal velocidadeAudio) {
        this.velocidadeAudio = velocidadeAudio;
    }

    public Boolean getMascaraFocoAtiva() {
        return mascaraFocoAtiva;
    }

    public void setMascaraFocoAtiva(Boolean mascaraFocoAtiva) {
        this.mascaraFocoAtiva = mascaraFocoAtiva;
    }
}
