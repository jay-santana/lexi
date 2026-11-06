import { Link } from "react-router-dom";

function Biblioteca() {
  return (
    <main>
      <h1>Biblioteca</h1>

      <p>Escolha ou adicione um texto para leitura.</p>

      <Link to="/">Voltar para o início</Link>

      <br />

      <Link to="/leitor">Abrir leitor</Link>
    </main>
  );
}

export default Biblioteca;