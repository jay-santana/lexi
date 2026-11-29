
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
  onRename,
  onRemove,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [renaming, setRenaming] = useState(false);

  async function handleRename() {
    setMenuOpen(false);

    const newTitle = window.prompt(
      "Digite o novo título do documento:",
      item.title
    );

    if (newTitle === null) return;

    const trimmedTitle = newTitle.trim();

    if (!trimmedTitle) {
      window.alert("O título não pode ficar vazio.");
      return;
    }

    if (trimmedTitle.length > 180) {
      window.alert("O título deve ter no máximo 180 caracteres.");
      return;
    }

    if (trimmedTitle === item.title) return;

    setRenaming(true);

    try {
      await onRename(item.id, trimmedTitle);
    } catch {
      window.alert("Não foi possível renomear o documento.");
    } finally {
      setRenaming(false);
    }
  }

  async function handleRemove() {
    const confirmed = window.confirm(
    "Tem certeza de que deseja remover este documento da sua Biblioteca?"
    );

    if (!confirmed) return;

    setMenuOpen(false);
    setRemoving(true);

    try {
      await onRemove(item.id);
    } catch {
      window.alert("Não foi possível remover o documento.");
    } finally {
      setRemoving(false);
    }
  }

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
            disabled={removing || renaming || busy}
          >
            <MoreVerticalIcon size={18} />
          </button>

          {menuOpen && (
            <div className="text-card__dropdown" role="menu">
              <button
                type="button"
                role="menuitem"
                disabled
                className="text-card__dropdown-item"
                onClick={() => onToggleFavorite(item)}
              >
                {item.favorite ? "Remover favorito" : "Favoritar"}
              </button>

              <button
                type="button"
                role="menuitem"
                disabled
                className="text-card__dropdown-item"
                onClick={() => onToggleCompleted(item)}
              >
                {item.completed ? "Marcar em leitura" : "Marcar como lido"}
              </button>

              <button
                type="button"
                role="menuitem"
                disabled={busy || removing || renaming}
                className="text-card__dropdown-item"
                onClick={handleRename}
              >
                Renomear
              </button>

              <button
                type="button"
                role="menuitem"
                disabled={busy || removing || renaming}
                className="text-card__dropdown-item text-card__dropdown-item--danger"
                onClick={handleRemove}
              >
                Remover
              </button>
            </div>
          )}
        </div>
      </div>

      <h3 className="text-card__title">{item.title}</h3>

      {item.hasFile && (
        <a href={fileDownloadUrl(item.id)}>
          Baixar arquivo original
        </a>
      )}

      <div className="text-card__progress-wrap">
        <span className="text-card__progress-label">
          Progresso de leitura desativado
        </span>

        <div
          className="text-card__progress-track"
          aria-hidden="true"
        >
          <div
            className="text-card__progress-fill"
            style={{ width: "0%" }}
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
