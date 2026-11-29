import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchSession, loginUser, logoutUser } from "../../services/authService";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [usuario, setUsuario] = useState(null);
  const [mensagem, setMensagem] = useState("");
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchSession(controller.signal).then(setUsuario).catch(() => {});
    return () => controller.abort();
  }, []);

  async function entrar(evento) {
    evento.preventDefault();
    setOcupado(true);
    setMensagem("");
    try {
      await loginUser({ email, password: senha });
      // Abre a Biblioteca após o servidor criar a sessão.
      navigate("/biblioteca", { replace: true });
    } catch (erro) {
      setMensagem(erro.response?.status === 401
        ? "E-mail ou senha inválidos."
        : erro.response?.status === 400
          ? "Verifique o e-mail e a senha informados."
          : "Não foi possível conectar ao servidor. Verifique se o backend está ligado.");
    } finally {
      setOcupado(false);
    }
  }

  async function sair() {
    setOcupado(true);
    try {
      await logoutUser();
      setUsuario(null);
      setMensagem("Sessão encerrada.");
    } catch {
      setMensagem("Não foi possível encerrar a sessão. Verifique a conexão.");
    } finally {
      setOcupado(false);
    }
  }

  return (
    <main className="login-container">
      <section className="login-card">
        <Link to="/" className="login-voltar">← Voltar</Link>
        <h1>{usuario ? "Minha conta" : "Entrar no Lexi"}</h1>
        {usuario ? (
          <>
            <p>Olá, <strong>{usuario.nome}</strong>.</p>
            <p>{usuario.email}</p>
            <p>{usuario.email}</p>
            <p><Link to="/biblioteca">Ir para minha Biblioteca</Link></p>
            <button type="button" onClick={sair} disabled={ocupado}>Sair</button>
          </>
        ) : (
          <form onSubmit={entrar}>
            <label htmlFor="email">E-mail</label>
            <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <label htmlFor="senha">Senha</label>
            <input id="senha" type="password" autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} />
            <button type="submit" disabled={ocupado}>{ocupado ? "Entrando..." : "Entrar"}</button>
          </form>
        )}
        {mensagem && <p role="alert" className="login-mensagem">{mensagem}</p>}
      </section>
    </main>
  );
}
