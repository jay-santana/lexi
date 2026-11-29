
import { useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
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
import "./Biblioteca.css";

const SECTION_TITLES = {
  all: "Meus textos",
  favorites: "Favoritos",
  completed: "Lidos",
};

function Biblioteca() {
  const navigate = useNavigate();
  const { user, logout } = useOutletContext();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  // A rota já é protegida pelo RequireSession.
  // Portanto, somente usuários autenticados chegam aqui.
  const mode = "account";

  const {
    filteredTexts,
    addText,
    addDocument,
    loading,
    error,
    pendingId,
    removeText,
    renameText,
  } = useLibrary(mode);

  async function handleLogout() {
    setSigningOut(true);
    setLogoutError("");

    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      setLogoutError("Não foi possível encerrar a sessão. Tente novamente.");
      setSigningOut(false);
    }
  }

  const handleOpenReader = (item) => {
    navigate(`/leitor?id=${encodeURIComponent(item.id)}`);
  };

  return (
    <div className="biblioteca-layout">
      <LibrarySidebar
        activeFilter="all"
        onSelectFilter={() => {}}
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
              <h1 className="biblioteca-topbar__title">
                Minha Biblioteca
              </h1>

              <Link to="/login" className="biblioteca-topbar__account">
                {`Minha conta · ${user.nome}`}
              </Link>
            </div>
          </div>

          <div className="biblioteca-topbar__right">
            <button
              type="button"
              className="biblioteca-topbar__logout"
              onClick={handleLogout}
              disabled={signingOut}
            >
              {signingOut ? "Saindo…" : "Sair"}
            </button>

            <span>{user.nome}</span>

            <div className="biblioteca-search">
              <input
                type="search"
                className="biblioteca-search__input"
                placeholder="Buscar texto..."
                value=""
                readOnly
                aria-label="Busca desativada"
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
          {logoutError && <p role="alert">{logoutError}</p>}

          <UploadDropzone
            onTextImported={addText}
            onFileImported={addDocument}
          />

          <section
            className="biblioteca-list-section"
            aria-labelledby="section-texts-heading"
          >
            <div className="biblioteca-list-header">
              <h2
                id="section-texts-heading"
                className="biblioteca-list-header__title"
              >
                {SECTION_TITLES.all}
              </h2>

              <label className="biblioteca-sort">
                <span className="biblioteca-sort__label">
                  Ordenar:
                </span>

                <div className="biblioteca-sort__select-wrap">
                  <select
                    className="biblioteca-sort__select"
                    value="recent"
                    disabled
                    aria-label="Ordenação desativada"
                  >
                    <option value="recent">Recentes</option>
                    <option value="progress">Progresso</option>
                    <option value="title">Título (A–Z)</option>
                  </select>

                  <span
                    className="biblioteca-sort__chevron"
                    aria-hidden="true"
                  >
                    <ChevronDownIcon size={15} />
                  </span>
                </div>
              </label>
            </div>

            {error && <p role="alert">{error}</p>}

            {loading ? (
              <p role="status">Carregando seus documentos...</p>
            ) : filteredTexts.length === 0 ? (
              <div className="biblioteca-empty">
                <p>Nenhum documento encontrado na sua biblioteca.</p>
              </div>
            ) : (
              <div className="biblioteca-grid">
                {filteredTexts.map((item) => (
                  <TextCard
                    key={item.id}
                    item={item}
                    onOpenReader={handleOpenReader}
                    busy={pendingId !== null}
                    onToggleFavorite={() => {}}
                    onToggleCompleted={() => {}}
                    onRename={renameText}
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
