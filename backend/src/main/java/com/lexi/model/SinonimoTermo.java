
package com.lexi.model;

public class SinonimoTermo {

    private Long idSinonimo;

    private TermoGlossario termo;

    private String sinonimo;

    public SinonimoTermo() {
    }

    public Long getIdSinonimo() {
        return idSinonimo;
    }

    public void setIdSinonimo(Long idSinonimo) {
        this.idSinonimo = idSinonimo;
    }

    public TermoGlossario getTermo() {
        return termo;
    }

    public void setTermo(TermoGlossario termo) {
        this.termo = termo;
    }

    public String getSinonimo() {
        return sinonimo;
    }

    public void setSinonimo(String sinonimo) {
        this.sinonimo = sinonimo;
    }
}
