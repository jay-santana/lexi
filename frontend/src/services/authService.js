import api from "./api";

export async function loginUser({ email, password }) {
  // O servidor cria a sessão usada ao listar, enviar e excluir arquivos.
  const { data } = await api.post("/auth/login", { email, senha: password }, {
    withCredentials: true,
  });
  return data;
}

export async function registerUser({ name, email, password }) {
  // O cadastro cria a conta e o login abre a sessão para acessar a Biblioteca.
  await api.post("/usuarios", { nome: name, email, senha: password });
  return loginUser({ email, password });
}

export async function fetchSession(signal) {
  // O cookie identifica a conta ativa mesmo depois de recarregar a página.
  const { data } = await api.get("/auth/sessao", { withCredentials: true, signal });
  return data;
}

export async function logoutUser() {
  // Encerra a sessão no servidor antes de sair da área da conta.
  await api.post("/auth/logout", null, { withCredentials: true });
}
