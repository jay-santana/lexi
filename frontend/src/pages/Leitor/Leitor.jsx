import { Link } from "react-router-dom";

function Leitor() {
  return (
    <main>
      <h1>Leitor Lexi</h1>

      <p>Seu ambiente de leitura personalizada.</p>

      <Link to="/biblioteca">Voltar para biblioteca</Link>
    </main>
  );
}

export default Leitor;