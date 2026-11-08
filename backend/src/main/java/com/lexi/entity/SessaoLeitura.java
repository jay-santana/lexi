package com.lexi.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "sessao_leitura")
public class SessaoLeitura {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_sessao")
    private Long idSessao;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_documento")
    private Documento documento;

    @Column(name = "inicio_sessao", nullable = false, updatable = false)
    private LocalDateTime inicioSessao;

    @Column(name = "fim_sessao")
    private LocalDateTime fimSessao;

    @Column(name = "duracao_segundos", nullable = false)
    private Integer duracaoSegundos = 0;

    @Column(name = "posicao_caractere")
    private Long posicaoCaractere;

    @Column(name = "leitura_concluida", nullable = false)
    private Boolean leituraConcluida = false;

    @Column(name = "utilizou_tts", nullable = false)
    private Boolean utilizouTts = false;

    @Column(name = "utilizou_mascara_foco", nullable = false)
    private Boolean utilizouMascaraFoco = false;

    @Column(name = "utilizou_destaque_palavras", nullable = false)
    private Boolean utilizouDestaquePalavras = false;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_dispositivo")
    private TipoDispositivo tipoDispositivo;

    @Column(name = "sistema_operacional", length = 80)
    private String sistemaOperacional;

    @Column(name = "navegador", length = 80)
    private String navegador;

    public enum TipoDispositivo {
        COMPUTADOR,
        TABLET,
        CELULAR,
        OUTRO
    }

    @PrePersist
    protected void prePersist() {
        if (inicioSessao == null) {
            inicioSessao = LocalDateTime.now();
        }
    }

    public SessaoLeitura() {
    }

    // Getters e setters

    public Long getIdSessao() {
        return idSessao;
    }

    public void setIdSessao(Long idSessao) {
        this.idSessao = idSessao;
    }

    public Documento getDocumento() {
        return documento;
    }

    public void setDocumento(Documento documento) {
        this.documento = documento;
    }

    public LocalDateTime getInicioSessao() {
        return inicioSessao;
    }

    public void setInicioSessao(LocalDateTime inicioSessao) {
        this.inicioSessao = inicioSessao;
    }

    public LocalDateTime getFimSessao() {
        return fimSessao;
    }

    public void setFimSessao(LocalDateTime fimSessao) {
        this.fimSessao = fimSessao;
    }

    public Integer getDuracaoSegundos() {
        return duracaoSegundos;
    }

    public void setDuracaoSegundos(Integer duracaoSegundos) {
        this.duracaoSegundos = duracaoSegundos;
    }

    public Long getPosicaoCaractere() {
        return posicaoCaractere;
    }

    public void setPosicaoCaractere(Long posicaoCaractere) {
        this.posicaoCaractere = posicaoCaractere;
    }

    public Boolean getLeituraConcluida() {
        return leituraConcluida;
    }

    public void setLeituraConcluida(Boolean leituraConcluida) {
        this.leituraConcluida = leituraConcluida;
    }

    public Boolean getUtilizouTts() {
        return utilizouTts;
    }

    public void setUtilizouTts(Boolean utilizouTts) {
        this.utilizouTts = utilizouTts;
    }

    public Boolean getUtilizouMascaraFoco() {
        return utilizouMascaraFoco;
    }

    public void setUtilizouMascaraFoco(Boolean utilizouMascaraFoco) {
        this.utilizouMascaraFoco = utilizouMascaraFoco;
    }

    public Boolean getUtilizouDestaquePalavras() {
        return utilizouDestaquePalavras;
    }

    public void setUtilizouDestaquePalavras(Boolean utilizouDestaquePalavras) {
        this.utilizouDestaquePalavras = utilizouDestaquePalavras;
    }

    public TipoDispositivo getTipoDispositivo() {
        return tipoDispositivo;
    }

    public void setTipoDispositivo(TipoDispositivo tipoDispositivo) {
        this.tipoDispositivo = tipoDispositivo;
    }

    public String getSistemaOperacional() {
        return sistemaOperacional;
    }

    public void setSistemaOperacional(String sistemaOperacional) {
        this.sistemaOperacional = sistemaOperacional;
    }

    public String getNavegador() {
        return navegador;
    }

    public void setNavegador(String navegador) {
        this.navegador = navegador;
    }
}
