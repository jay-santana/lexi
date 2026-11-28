import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./Login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [usuario, setUsuario] = useState(null);
  const [mensagem, setMensagem] = useState("");
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    api.get("/auth/sessao", { withCredentials: true })
      .then(({ data }) => setUsuario(data))
      .catch(() => {});
  }, []);

  async function entrar(evento) {
    evento.preventDefault();
    setOcupado(true);
    setMensagem("");
    try {
      const { data } = await api.post("/auth/login", { email, senha }, { withCredentials: true });
      setUsuario(data);
      setSenha("");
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
      await api.post("/auth/logout", null, { withCredentials: true });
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
        <h1>Teste de login</h1>
        {usuario ? (
          <>
            <p>Login realizado com sucesso!</p>
            <p>Olá, <strong>{usuario.nome}</strong>.</p>
            <p>{usuario.email}</p>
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
