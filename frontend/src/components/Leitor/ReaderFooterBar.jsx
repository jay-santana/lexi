import {
  ChevronLeftIcon,
  ChevronRightIcon,
  EyeIcon,
} from "../Icons/Icons";
import "./ReaderFooterBar.css";

function ReaderFooterBar({
  chapterLabel,
  currentPage,
  totalPages,
  onChangePage,
  focusMaskEnabled,
  focusMaskHeight,
  onToggleFocusMask,
  onChangeFocusMaskHeight,
}) {
  return (
    <section
      className="reader-footer-bar"
      aria-label="Navegação de páginas e modo foco"
    >
      <div className="reader-footer-bar__progress-row">
        <span className="reader-footer-bar__chapter">{chapterLabel}</span>

        <input
          type="range"
          min={0}
          max={Math.max(0, totalPages - 1)}
          value={currentPage}
          onChange={(e) => onChangePage(Number(e.target.value))}
          className="reader-footer-bar__slider"
          aria-label="Progresso de leitura por página"
        />

        <span className="reader-footer-bar__counter">
          {currentPage + 1} / {totalPages}
        </span>
      </div>

      <div className="reader-footer-bar__controls-row">
        <div className="reader-footer-bar__nav-buttons">
          <button
            type="button"
            className="reader-nav-btn"
            onClick={() => onChangePage(currentPage - 1)}
            disabled={currentPage <= 0}
          >
            <ChevronLeftIcon size={16} />
            <span>Anterior</span>
          </button>

          <button
            type="button"
            className="reader-nav-btn"
            onClick={() => onChangePage(currentPage + 1)}
            disabled={currentPage >= totalPages - 1}
          >
            <span>Próximo</span>
            <ChevronRightIcon size={16} />
          </button>
        </div>

        <div className="reader-footer-bar__focus-group">
          {focusMaskEnabled && (
            <label className="reader-focus-height">
              <span className="sr-only">Altura da faixa iluminada</span>
              <input
                type="range"
                min="64"
                max="220"
                step="6"
                value={focusMaskHeight}
                onChange={(e) =>
                  onChangeFocusMaskHeight(Number(e.target.value))
                }
                title={`Altura da faixa: ${focusMaskHeight}px`}
                className="reader-focus-height__range"
              />
            </label>
          )}

          <button
            type="button"
            role="switch"
            aria-checked={focusMaskEnabled}
            className="reader-focus-toggle"
            onClick={onToggleFocusMask}
          >
            <EyeIcon size={18} />
            <span>Modo Foco</span>
            <span
              className={`reader-focus-toggle__track ${
                focusMaskEnabled ? "reader-focus-toggle__track--on" : ""
              }`}
              aria-hidden="true"
            >
              <span className="reader-focus-toggle__thumb" />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}

export default ReaderFooterBar;
