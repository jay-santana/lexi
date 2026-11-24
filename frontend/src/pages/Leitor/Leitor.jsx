import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../../services/api";
import "../../components/EntradaTexto/EntradaTexto.css";

function Leitor() {
  const [parametros] = useSearchParams();
  const id = parametros.get("id");
  const [resultado, setResultado] = useState(null);
  const [tentativa, setTentativa] = useState(0);
  const idValido = /^[1-9]\d*$/.test(id ?? "");

  useEffect(() => {
    if (!idValido) return;
    let ativo = true;
    api.get(`/textos/${id}`, { timeout: 15000 })
      .then(({ data }) => {
        if (ativo) setResultado({ id, tentativa, documento: data });
      })
      .catch((error) => {
        if (ativo) setResultado({ id, tentativa, erro: error.response?.status === 404
          ? "Texto não encontrado na Biblioteca."
          : "Não foi possível carregar o texto salvo. Tente novamente." });
      });
    return () => { ativo = false; };
  }, [id, idValido, tentativa]);

  const atual = resultado?.id === id && resultado?.tentativa === tentativa ? resultado : null;

  return (
    <main className="leitor-pagina">
      <h1>Leitor Lexi</h1>

      <p>Seu ambiente de leitura personalizada.</p>

      {!idValido ? (
        <p>Nenhum texto selecionado. Abra um texto salvo na Biblioteca.</p>
      ) : !atual ? (
        <p role="status">Carregando texto…</p>
      ) : atual.erro ? (
        <>
          <p role="alert">{atual.erro}</p>
          <button type="button" onClick={() => setTentativa((valor) => valor + 1)}>Tentar novamente</button>
        </>
      ) : (
        <article className="leitor-texto" aria-labelledby="leitor-texto-titulo">
          <h2 id="leitor-texto-titulo">{atual.documento.titulo}</h2>
          <div className="leitor-conteudo">{atual.documento.texto}</div>
        </article>
      )}

      <Link to="/biblioteca">Voltar para biblioteca</Link>
    </main>
  );
}

export default Leitor;
