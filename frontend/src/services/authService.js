import api from "./api";

/**
 * Serviço de autenticação preparado para integração futura com API RESTful.
 * Enquanto o backend não estiver conectado, utiliza persistência local simulada.
 */
const AUTH_STORAGE_KEY = "lexi_user_session";

export async function loginUser({ email, password }) {
  try {
    const response = await api.post("/auth/login", { email, password });
    const session = response.data;
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    return session;
  } catch {
    // Fallback local para demonstração sem backend ativo
    const mockSession = {
      user: {
        name: email.split("@")[0] || "Estudante",
        email,
      },
      token: "mock-jwt-token",
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(mockSession));
    return mockSession;
  }
}

export async function registerUser({ name, email, password }) {
  try {
    const response = await api.post("/auth/register", {
      name,
      email,
      password,
    });
    const session = response.data;
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    return session;
  } catch {
    const mockSession = {
      user: {
        name,
        email,
      },
      token: "mock-jwt-token",
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(mockSession));
    return mockSession;
  }
}

export function getStoredSession() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}
