import axios from "axios";

// Usa o mesmo host no desenvolvimento local para que o navegador aceite o cookie.
const localHost = window.location.hostname === "127.0.0.1" ? "127.0.0.1" : "localhost";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || `http://${localHost}:8080/api`,
});

export default api;