import api from "./api";

export async function loginUser({ email, password }) {
  const { data } = await api.post("/auth/login", { email, senha: password });
  return data;
}

export async function registerUser({ name, email, password }) {
  await api.post("/usuarios", { nome: name, email, senha: password });
  return loginUser({ email, password });
}

export async function getSession() {
  const { data } = await api.get("/auth/sessao");
  return data;
}

export async function logoutUser() {
  await api.post("/auth/logout");
}
