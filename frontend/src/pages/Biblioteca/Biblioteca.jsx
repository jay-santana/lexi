import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import EntradaTexto from "../../components/EntradaTexto/EntradaTexto";
import api from "../../services/api";

function TextosSalvos() {
  const [textos, setTextos] = useState(null);
  const [erro, setErro] = useState("");
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;
    api.get("/textos", { timeout: 15000 })
      .then(({ data }) => {
        if (ativo) setTextos(data);
      })
      .catch(() => {
        if (ativo) setErro("Não foi possível carregar os textos salvos. Confira se a API e o banco estão disponíveis.");
      });
    return () => { ativo = false; };
  }, [tentativa]);

  return (
    <section className="biblioteca-salvos" aria-labelledby="textos-salvos-titulo">
      <h2 id="textos-salvos-titulo">Textos salvos</h2>
      {erro ? (
        <>
          <p role="alert">{erro}</p>
          <button type="button" onClick={() => {
            setErro("");
            setTextos(null);
            setTentativa((atual) => atual + 1);
          }}>Tentar novamente</button>
        </>
      ) : textos === null ? (
        <p role="status">Carregando Biblioteca…</p>
      ) : textos.length === 0 ? (
        <p>Nenhum texto salvo. Digite seu primeiro texto abaixo.</p>
      ) : (
        <ul>
          {textos.map((texto) => (
            <li key={texto.id}>
              <Link to={`/leitor?id=${texto.id}`}>{texto.titulo}</Link>
              <small>Salvo em {new Date(texto.dataAdicao).toLocaleString("pt-BR")}</small>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Biblioteca() {
  return (
    <main className="biblioteca-pagina">
      <h1>Biblioteca</h1>

      <p>Escolha ou adicione um texto para leitura.</p>

      <TextosSalvos />
      <EntradaTexto />

      <Link to="/">Voltar para o início</Link>

    </main>
  );
}

export default Biblioteca;
