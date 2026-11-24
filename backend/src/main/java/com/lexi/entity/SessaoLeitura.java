package com.lexi.entity;

import java.time.LocalDateTime;

public class SessaoLeitura {

    private Long idSessao;

    private Documento documento;

    private LocalDateTime inicioSessao;

    private LocalDateTime fimSessao;

    private Integer duracaoSegundos = 0;

    private Long posicaoCaractere;

    private Boolean leituraConcluida = false;

    private Boolean utilizouTts = false;

    private Boolean utilizouMascaraFoco = false;

    private Boolean utilizouDestaquePalavras = false;

    private TipoDispositivo tipoDispositivo;

    private String sistemaOperacional;

    private String navegador;

    public enum TipoDispositivo {
        COMPUTADOR,
        TABLET,
        CELULAR,
        OUTRO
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
