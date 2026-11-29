import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import LibrarySidebar from "../../components/Biblioteca/LibrarySidebar";
import UploadDropzone from "../../components/Biblioteca/UploadDropzone";
import TextCard from "../../components/Biblioteca/TextCard";
import {
  SearchIcon,
  BellIcon,
  MenuIcon,
  ChevronDownIcon,
} from "../../components/Icons/Icons";
import { useLibrary } from "../../hooks/useLibrary";
import { fetchSession, logoutUser } from "../../services/authService";
import "./Biblioteca.css";

const SECTION_TITLES = {
  all: "Meus textos",
  favorites: "Favoritos",
  completed: "Lidos",
};

function Biblioteca() {
  const navigate = useNavigate();
  const { user, logout } = useOutletContext();
  const [logoutError, setLogoutError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [account, setAccount] = useState(undefined);
  const [accountError, setAccountError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const mode = account ? "account" : account === null ? "guest" : "pending";

  useEffect(() => {
    // Exibe apenas a conta confirmada pelo servidor para esta sessão.
    const controller = new AbortController();
    fetchSession(controller.signal).then(setAccount).catch((error) => {
      if (controller.signal.aborted) return;
      if (error.response?.status === 401) {
        setAccount(null);
      } else {
        setAccountError("Não foi possível verificar sua sessão. Recarregue a página.");
      }
    });
    return () => controller.abort();
  }, []);

  const {
    filteredTexts,
    searchQuery,
    setSearchQuery,
    activeFilter,
    setActiveFilter,
    sortBy,
    setSortBy,
    addText,
    addDocument,
    libraryError,
    toggleFavorite,
    toggleCompleted,
    updateText,
    loading,
    error,
    pendingId,
    removeText,
  } = useLibrary(mode);

  async function handleLogout() {
    setSigningOut(true);
    setAccountError("");
    try {
      // A navegação descarta os cartões da conta ao fechar a Biblioteca.
      await logoutUser();
      navigate("/login", { replace: true });
    } catch {
      setAccountError("Não foi possível sair da conta. Tente novamente.");
      setSigningOut(false);
    }
  }

  const handleOpenReader = (item) => {
    navigate(`/leitor?id=${encodeURIComponent(item.id)}`, {
      // Para documentos da API, o leitor busca o conteúdo pelo ID.
      state: typeof item.id === "string" ? { textItem: item } : null,
    });
  };

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
    } catch {
      setLogoutError("Não foi possível encerrar a sessão. Tente novamente.");
    }
  }

  return (
    <div className="biblioteca-layout">
      <LibrarySidebar
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
        isOpenMobile={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
      />

      <div className="biblioteca-main-wrap">
        <header className="biblioteca-topbar">
          <div className="biblioteca-topbar__left">
            <button
              type="button"
              className="biblioteca-icon-btn biblioteca-mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menu lateral"
            >
              <MenuIcon size={20} />
            </button>
            <div>
              <h1 className="biblioteca-topbar__title">Minha Biblioteca</h1>
              {mode !== "pending" && (
                <Link to="/login" className="biblioteca-topbar__account">
                  {account ? `Minha conta · ${account.nome}` : "Entrar"}
                </Link>
              )}
            </div>
          </div>

          <div className="biblioteca-topbar__right">
            {account && (
              <button
                type="button"
                className="biblioteca-topbar__logout"
                onClick={handleLogout}
                disabled={signingOut}
              >
                {signingOut ? "Saindo…" : "Sair"}
              </button>
            )}
            <span>{user.nome}</span>
            <div className="biblioteca-search">
              <input
                type="search"
                className="biblioteca-search__input"
                placeholder="Buscar texto..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Buscar texto na biblioteca"
              />
              <span className="biblioteca-search__icon" aria-hidden="true">
                <SearchIcon size={18} />
              </span>
            </div>

            <button
              type="button"
              className="biblioteca-icon-btn"
              aria-label="Notificações"
            >
              <BellIcon size={19} />
            </button>

            <button
              type="button"
              className="biblioteca-icon-btn"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Menu"
            >
              <MenuIcon size={19} />
            </button>
          </div>
        </header>

        <main className="biblioteca-content">
          {accountError && <p role="alert">{accountError}</p>}
          {mode === "pending" && !accountError && <p role="status">Verificando sua sessão…</p>}
          {mode !== "pending" && (
            <UploadDropzone onTextImported={addText} onFileImported={addDocument} />
          )}

          <section className="biblioteca-list-section" aria-labelledby="section-texts-heading">
            <div className="biblioteca-list-header">
              <h2 id="section-texts-heading" className="biblioteca-list-header__title">
                {SECTION_TITLES[activeFilter] || "Meus textos"}
              </h2>

              <label className="biblioteca-sort">
                <span className="biblioteca-sort__label">Ordenar:</span>
                <div className="biblioteca-sort__select-wrap">
                  <select
                    className="biblioteca-sort__select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    aria-label="Ordenar textos"
                  >
                    <option value="recent">Recentes</option>
                    <option value="progress">Progresso</option>
                    <option value="title">Título (A–Z)</option>
                  </select>
                  <span className="biblioteca-sort__chevron" aria-hidden="true">
                    <ChevronDownIcon size={15} />
                  </span>
                </div>
              </label>
            </div>

            {libraryError && <p role="alert">{libraryError}</p>}

            {mode === "pending" ? null : filteredTexts.length === 0 ? (
              <div className="biblioteca-empty">
                <p>Nenhum texto encontrado para este filtro.</p>
              </div>
            ) : (
              <div className="biblioteca-grid">
                {filteredTexts.map((item) => (
                  <TextCard
                    key={item.id}
                    item={item}
                    onOpenReader={handleOpenReader}
                    busy={pendingId !== null}
                    onToggleFavorite={() => updateText(item, "favorito")}
                    onToggleCompleted={() => updateText(item, "leitura")}
                    onRemove={removeText}
                  />
                ))}
              </div>
            )}
          </section>
        </main>

        <footer className="biblioteca-footer">
          <p>© 2024 Lexi Education. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
}

export default Biblioteca;
