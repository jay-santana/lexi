package com.lexi.entity;

import java.time.LocalDateTime;

public class VersaoSimplificada {

    private Long idVersao;

    private Documento documento;

    private String conteudoSimplificado;

    private LocalDateTime dataGeracao;

    private LocalDateTime dataAtualizacao;

    public VersaoSimplificada() {
    }

    public Long getIdVersao() {
        return idVersao;
    }

    public void setIdVersao(Long idVersao) {
        this.idVersao = idVersao;
    }

    public Documento getDocumento() {
        return documento;
    }

    public void setDocumento(Documento documento) {
        this.documento = documento;
    }

    public String getConteudoSimplificado() {
        return conteudoSimplificado;
    }

    public void setConteudoSimplificado(String conteudoSimplificado) {
        this.conteudoSimplificado = conteudoSimplificado;
    }

    public LocalDateTime getDataGeracao() {
        return dataGeracao;
    }

    public void setDataGeracao(LocalDateTime dataGeracao) {
        this.dataGeracao = dataGeracao;
    }

    public LocalDateTime getDataAtualizacao() {
        return dataAtualizacao;
    }

    public void setDataAtualizacao(LocalDateTime dataAtualizacao) {
        this.dataAtualizacao = dataAtualizacao;
    }
}