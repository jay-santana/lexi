import { Link } from "react-router-dom";

function Landing() {
  return (
    <main>
      <h1>Lexi</h1>

      <p>
        Uma experiência de leitura mais acessível e personalizada.
      </p>

      <p><Link to="/login">Testar login</Link></p>

      <Link to="/biblioteca">
        Acessar biblioteca
      </Link>
    </main>
  );
}

export default Landing;