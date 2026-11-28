import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./EntradaTexto.css";

const MAX_CARACTERES = 50000;

function EntradaTexto() {
  const [texto, setTexto] = useState("");
  const [titulo, setTitulo] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();

  async function enviarTexto(event) {
    event.preventDefault();
    if (enviando) return;

    if (!texto.trim()) {
      setErro("Digite um texto para continuar.");
      return;
    }
    if (texto.length > MAX_CARACTERES) {
      setErro("O texto deve ter no máximo 50.000 caracteres.");
      return;
    }

    setErro("");
    setEnviando(true);
    try {
      const { data } = await api.post("/textos", { texto, titulo }, { timeout: 15000 });
      if (!Number.isSafeInteger(data?.id) || typeof data?.texto !== "string" || data.texto !== texto) {
        setErro("O texto recebido está diferente do original. Tente enviar novamente.");
        return;
      }
      navigate(`/leitor?id=${data.id}`);
    } catch (error) {
      setErro(
        error.response?.status === 400
          ? error.response.data?.detail || "Verifique o texto informado."
          : "Não foi possível confirmar o salvamento. Confira a Biblioteca antes de tentar novamente.",
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="entrada-texto" aria-labelledby="entrada-texto-titulo">
      <h2 id="entrada-texto-titulo">Digite seu texto</h2>
      <p>Cole ou escreva o conteúdo para salvar na Biblioteca e abrir no Leitor.</p>
      <form onSubmit={enviarTexto} noValidate aria-busy={enviando}>
        <label htmlFor="texto-titulo">Título (opcional)</label>
        <input
          id="texto-titulo"
          value={titulo}
          onChange={(event) => setTitulo(event.target.value)}
          maxLength={180}
          disabled={enviando}
          placeholder="Se não preencher, usaremos o início do texto"
        />
        <label htmlFor="texto-livre">Texto para leitura</label>
        <textarea
          id="texto-livre"
          value={texto}
          onChange={(event) => {
            setTexto(event.target.value);
            setErro("");
          }}
          maxLength={MAX_CARACTERES}
          rows={10}
          required
          disabled={enviando}
          aria-invalid={Boolean(erro)}
          aria-describedby={`texto-limite${erro ? " texto-erro" : ""}`}
        />
        <p id="texto-limite" className="entrada-texto-contador" aria-live="off">
          {texto.length.toLocaleString("pt-BR")} de 50.000 caracteres
        </p>
        {erro && <p id="texto-erro" role="alert">{erro}</p>}
        <button type="submit" disabled={enviando}>
          {enviando ? "Salvando texto…" : "Salvar e abrir no Leitor"}
        </button>
      </form>
    </section>
  );
}

export default EntradaTexto;
