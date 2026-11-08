package com.lexi.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "versao_simplificada")
public class VersaoSimplificada {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_versao")
    private Long idVersao;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_documento", nullable = false, unique = true)
    private Documento documento;

    @Column(
        name = "conteudo_simplificado",
        nullable = false,
        columnDefinition = "LONGTEXT"
    )
    private String conteudoSimplificado;

    @Column(name = "data_geracao", nullable = false, updatable = false)
    private LocalDateTime dataGeracao;

    @Column(name = "data_atualizacao", nullable = false, insertable = false, updatable = false)
    private LocalDateTime dataAtualizacao;

    @PrePersist
    protected void prePersist() {
        if (dataGeracao == null) {
            dataGeracao = LocalDateTime.now();
        }
    }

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