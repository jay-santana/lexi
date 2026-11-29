import { useState } from "react";
import { DocumentIcon, MoreVerticalIcon } from "../Icons/Icons";
import { fileDownloadUrl } from "../../services/textService";
import "./TextCard.css";

function TextCard({
  item,
  busy,
  onOpenReader,
  onToggleFavorite,
  onToggleCompleted,
  onRemove,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [removing, setRemoving] = useState(false);

  return (
    <article className={`text-card text-card--${item.accent || "teal"}`}>
      <div className="text-card__header">
        <div className="text-card__badge" aria-hidden="true">
          <DocumentIcon size={21} />
        </div>

        <div className="text-card__menu-wrap">
          <button
            type="button"
            className="text-card__menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={`Opções para ${item.title}`}
            aria-expanded={menuOpen}
            disabled={removing}
          >
            <MoreVerticalIcon size={18} />
          </button>

          {menuOpen && (
            <div className="text-card__dropdown" role="menu">
              <button
                type="button"
                role="menuitem"
                disabled={busy}
                className="text-card__dropdown-item"
                onClick={() => {
                  onToggleFavorite(item);
                  setMenuOpen(false);
                }}
              >
                {item.favorite ? "Remover favorito" : "Favoritar"}
              </button>
              <button
                type="button"
                role="menuitem"
                disabled={busy}
                className="text-card__dropdown-item"
                onClick={() => {
                  onToggleCompleted(item);
                  setMenuOpen(false);
                }}
              >
                {item.completed ? "Marcar em leitura" : "Marcar como lido"}
              </button>
              <button
                type="button"
                role="menuitem"
                disabled={busy}
                className="text-card__dropdown-item text-card__dropdown-item--danger"
                onClick={async () => {
                  // Fecha o menu e bloqueia outra exclusão enquanto aguarda a resposta.
                  setMenuOpen(false);
                  setRemoving(true);
                  try {
                    await onRemove(item.id);
                  } finally {
                    setRemoving(false);
                  }
                }}
              >
                Remover
              </button>
            </div>
          )}
        </div>
      </div>

      <h3 className="text-card__title">{item.title}</h3>
      {item.hasFile && <a href={fileDownloadUrl(item.id)}>Baixar arquivo original</a>}

      <div className="text-card__progress-wrap">
        <span className="text-card__progress-label">{item.progress}% lido</span>
        <div
          className="text-card__progress-track"
          role="progressbar"
          aria-valuenow={item.progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Progresso de leitura de ${item.title}`}
        >
          <div
            className="text-card__progress-fill"
            style={{ width: `${Math.max(4, item.progress)}%` }}
          />
        </div>
      </div>

      <button
        type="button"
        className="text-card__cta"
        onClick={() => onOpenReader(item)}
      >
        Continuar Lendo
      </button>
    </article>
  );
}

export default TextCard;
