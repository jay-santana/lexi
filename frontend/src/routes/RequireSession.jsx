
import { useEffect, useState } from "react";
import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { fetchSession, logoutUser } from "../services/authService";

export default function RequireSession() {
  const location = useLocation();
  const [session, setSession] = useState({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();

    fetchSession(controller.signal)
      .then((user) => {
        setSession({ status: "ready", user });
      })
      .catch((err) => {
        if (controller.signal.aborted) return;

        if (err.response?.status === 401) {
          setSession({ status: "signed-out" });
          return;
        }

        setSession({ status: "error" });
      });

    return () => {
      controller.abort();
    };
  }, []);

  async function logout() {
    await logoutUser();
    setSession({ status: "signed-out" });
  }

  if (session.status === "signed-out") {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          returnTo: location.pathname + location.search,
        }}
      />
    );
  }

  if (session.status === "error") {
    return (
      <main>
        <p role="alert">
          Não foi possível verificar a sessão. Confira se o backend está rodando.
        </p>
        <Link to="/">Voltar ao início</Link>
      </main>
    );
  }

  if (session.status === "loading") {
    return <p role="status">Verificando sessão…</p>;
  }

  return <Outlet context={{ user: session.user, logout }} />;
}
