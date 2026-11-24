package com.lexi.entity;

import java.time.LocalDateTime;

public class SolicitacaoSimplificacao {

    private Long idSolicitacao;

    private SessaoLeitura sessaoLeitura;

    private LocalDateTime dataSolicitacao;

    private StatusSolicitacao statusSolicitacao = StatusSolicitacao.PENDENTE;

    public enum StatusSolicitacao {
        PENDENTE,
        CONCLUIDA,
        ERRO
    }

    public SolicitacaoSimplificacao() {
    }

    public Long getIdSolicitacao() {
        return idSolicitacao;
    }

    public void setIdSolicitacao(Long idSolicitacao) {
        this.idSolicitacao = idSolicitacao;
    }

    public SessaoLeitura getSessaoLeitura() {
        return sessaoLeitura;
    }

    public void setSessaoLeitura(SessaoLeitura sessaoLeitura) {
        this.sessaoLeitura = sessaoLeitura;
    }

    public LocalDateTime getDataSolicitacao() {
        return dataSolicitacao;
    }

    public void setDataSolicitacao(LocalDateTime dataSolicitacao) {
        this.dataSolicitacao = dataSolicitacao;
    }

    public StatusSolicitacao getStatusSolicitacao() {
        return statusSolicitacao;
    }

    public void setStatusSolicitacao(StatusSolicitacao statusSolicitacao) {
        this.statusSolicitacao = statusSolicitacao;
    }
}
