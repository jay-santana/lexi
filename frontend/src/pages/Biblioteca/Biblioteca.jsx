import { useState } from "react";
import { useNavigate } from "react-router-dom";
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
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const {
    filteredTexts,
    searchQuery,
    setSearchQuery,
    activeFilter,
    setActiveFilter,
    sortBy,
    setSortBy,
    addText,
    toggleFavorite,
    toggleCompleted,
    removeText,
  } = useLibrary();

  const handleOpenReader = (item) => {
    navigate(`/leitor?id=${encodeURIComponent(item.id)}`, {
      state: { textItem: item },
    });
  };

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
            <h1 className="biblioteca-topbar__title">Minha Biblioteca</h1>
          </div>

          <div className="biblioteca-topbar__right">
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
          <UploadDropzone onTextImported={addText} />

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

            {filteredTexts.length === 0 ? (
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
                    onToggleFavorite={toggleFavorite}
                    onToggleCompleted={toggleCompleted}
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
