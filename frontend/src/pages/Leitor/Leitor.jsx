
import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Logo from "../../components/Logo/Logo";
import ReaderToolbar from "../../components/Leitor/ReaderToolbar";
import ReaderFooterBar from "../../components/Leitor/ReaderFooterBar";
import FocusMask from "../../components/Leitor/FocusMask";
import { SearchIcon, ChevronDownIcon } from "../../components/Icons/Icons";
import { useReaderSettings } from "../../hooks/useReaderSettings";
import { useTextToSpeech } from "../../hooks/useTextToSpeech";
import { fetchLibraryText } from "../../services/textService";
import "./Leitor.css";

function Leitor() {
  const [params] = useSearchParams();
  const idParam = params.get("id");
  const id = /^[1-9][0-9]*$/.test(idParam ?? "") ? idParam : null;

  const [textItem, setTextItem] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) {
      setError("Nenhum documento foi selecionado.");
      return;
    }

    setTextItem(null);
    setError("");

    const controller = new AbortController();

    fetchLibraryText(id, controller.signal)
      .then((item) => {
        if (!controller.signal.aborted) {
          setTextItem(item);
        }
      })
      .catch((err) => {
        if (controller.signal.aborted) return;

        setError(
          err.response?.status === 404
            ? "Documento não encontrado na Biblioteca."
            : "Não foi possível carregar o documento."
        );
      });

    return () => controller.abort();
  }, [id]);

  if (error) {
    return (
      <main>
        <p role="alert">{error}</p>
        <Link to="/biblioteca">Voltar à Biblioteca</Link>
      </main>
    );
  }

  if (!textItem) {
    return <p role="status">Carregando documento...</p>;
  }

  return <Reader key={textItem.id} textItem={textItem} />;
}

function Reader({ textItem }) {
  const navigate = useNavigate();
  const { pages } = textItem;

  const [currentPage, setCurrentPage] = useState(0);

  const {
    settings,
    activeTheme,
    activeFont,
    updateSetting,
    resetSettings,
  } = useReaderSettings();

  const currentSentences = pages[currentPage] || pages[0];
  const tts = useTextToSpeech(currentSentences);

  const handleChangePage = (nextPage) => {
    const bounded = Math.max(
      0,
      Math.min(pages.length - 1, nextPage)
    );

    if (bounded === currentPage) return;

    tts.stop();
    setCurrentPage(bounded);
    tts.selectPosition(0, 0);
  };

  return (
    <div
      className="leitor-page"
      style={{
        backgroundColor: activeTheme.bg,
        color: activeTheme.text,
      }}
    >
      <FocusMask
        enabled={settings.focusMaskEnabled}
        bandHeight={settings.focusMaskHeight}
      />

      <header className="leitor-header">
        <div className="leitor-header__inner">
          <Logo variant="light" to="/" />

          <nav className="leitor-nav" aria-label="Navegação do leitor">
            <Link
              to="/biblioteca"
              className="leitor-nav__link leitor-nav__link--dropdown"
            >
              <span>Biblioteca</span>
              <ChevronDownIcon size={15} />
            </Link>

            <Link to="/" className="leitor-nav__link">
              Sobre Nós
            </Link>

            <Link to="/" className="leitor-nav__link">
              Preços
            </Link>

            <Link to="/" className="leitor-nav__link">
              Suporte
            </Link>
          </nav>

          <div className="leitor-header__actions">
            <button
              type="button"
              className="leitor-search-btn"
              onClick={() => navigate("/biblioteca")}
              aria-label="Buscar textos na biblioteca"
              title="Buscar na biblioteca"
            >
              <SearchIcon size={19} />
            </button>
          </div>
        </div>
      </header>

      <main className="leitor-main">
        <ReaderToolbar
          settings={settings}
          onUpdateSetting={updateSetting}
          onResetSettings={resetSettings}
          tts={tts}
        />

        <article
          className="leitor-canvas reading-text-block"
          aria-label={`Leitura de ${textItem.title}`}
          style={{
            fontFamily: activeFont.family,
            fontSize: `${settings.fontSize}px`,
            letterSpacing: `${settings.letterSpacing}em`,
            lineHeight: settings.lineHeight,
            color: activeTheme.text,
          }}
        >
          {currentSentences.map((sentence, sentenceIdx) => {
            const safeSentenceIdx = Math.min(
              tts.activeSentenceIndex,
              Math.max(0, currentSentences.length - 1)
            );

            const isSentenceActive =
              sentenceIdx === safeSentenceIdx;

            const words = sentence.split(/\s+/).filter(Boolean);

            return (
              <p
                key={`${currentPage}-${sentenceIdx}`}
                className={`leitor-sentence ${
                  isSentenceActive
                    ? "leitor-sentence--active"
                    : ""
                }`}
                style={
                  isSentenceActive
                    ? {
                        backgroundColor:
                          activeTheme.sentenceHighlight,
                      }
                    : undefined
                }
                onClick={() => tts.selectPosition(sentenceIdx, 0)}
              >
                {words.map((word, wordIdx) => {
                  const isWordActive =
                    isSentenceActive &&
                    wordIdx === tts.activeWordIndex;

                  return (
                    <span key={`${sentenceIdx}-${wordIdx}`}>
                      <span
                        className={`leitor-word ${
                          isWordActive
                            ? "leitor-word--active"
                            : ""
                        }`}
                        style={
                          isWordActive
                            ? {
                                backgroundColor:
                                  activeTheme.wordHighlight,
                              }
                            : undefined
                        }
                        onClick={(event) => {
                          event.stopPropagation();
                          tts.selectPosition(sentenceIdx, wordIdx);
                        }}
                      >
                        {word}
                      </span>

                      {wordIdx < words.length - 1 ? " " : ""}
                    </span>
                  );
                })}
              </p>
            );
          })}
        </article>

        <ReaderFooterBar
          chapterLabel={textItem.chapterLabel || "Capítulo 1"}
          currentPage={currentPage}
          totalPages={pages.length}
          onChangePage={handleChangePage}
          focusMaskEnabled={settings.focusMaskEnabled}
          focusMaskHeight={settings.focusMaskHeight}
          onToggleFocusMask={() =>
            updateSetting(
              "focusMaskEnabled",
              !settings.focusMaskEnabled
            )
          }
          onChangeFocusMaskHeight={(value) =>
            updateSetting("focusMaskHeight", value)
          }
        />
      </main>

      <footer className="leitor-copyright">
        <p>© 2024 Lexi Education. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default Leitor;
