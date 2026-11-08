
package com.lexi.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "usuario")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_usuario")
    private Long idUsuario;

    @Column(name = "nome", length = 120)
    private String nome;

    @Column(name = "email", length = 150, unique = true)
    private String email;

    @Column(name = "hash_senha", length = 255)
    private String hashSenha;

    @Enumerated(EnumType.STRING)
    @Column(name = "status_conta", nullable = false)
    private StatusConta statusConta = StatusConta.ATIVA;

    @Column(name = "data_cadastro", nullable = false, updatable = false)
    private LocalDateTime dataCadastro;

    @Column(name = "data_exclusao")
    private LocalDateTime dataExclusao;

    @Column(name = "fonte_tipografica", nullable = false, length = 60)
    private String fonteTipografica = "Lexend";

    @Column(name = "tema_visual", nullable = false, length = 30)
    private String temaVisual = "CREME";

    @Column(name = "velocidade_audio", nullable = false, precision = 3, scale = 2)
    private BigDecimal velocidadeAudio = new BigDecimal("1.00");

    @Column(name = "mascara_foco_ativa", nullable = false)
    private Boolean mascaraFocoAtiva = false;

    public enum StatusConta {
        ATIVA,
        EXCLUIDA
    }

    @PrePersist
    protected void prePersist() {
        if (dataCadastro == null) {
            dataCadastro = LocalDateTime.now();
        }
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
