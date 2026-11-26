import { useState } from "react";
import {
  PlayCircleIcon,
  PauseCircleIcon,
  StopSquareIcon,
  PaletteIcon,
  SpacingIcon,
  MoreHorizontalIcon,
} from "../Icons/Icons";
import { FONT_OPTIONS, READER_THEMES } from "../../data/mockTexts";
import "./ReaderToolbar.css";

function ReaderToolbar({
  settings,
  onUpdateSetting,
  onResetSettings,
  tts,
}) {
  const [openPanel, setOpenPanel] = useState(null); // null | "audio" | "font" | "theme" | "spacing" | "more"

  const togglePanel = (panelName) => {
    setOpenPanel((prev) => (prev === panelName ? null : panelName));
  };

  const handleListenClick = () => {
    setOpenPanel("audio");
    if (tts.isSupported && tts.status === "idle") {
      tts.play();
    }
  };

  return (
    <div className="reader-toolbar-wrap">
      <div className="reader-toolbar" role="toolbar" aria-label="Controles de leitura acessível">
        <button
          type="button"
          className={`reader-toolbar__btn reader-toolbar__btn--listen ${
            openPanel === "audio" || tts.status === "playing"
              ? "reader-toolbar__btn--active"
              : ""
          }`}
          onClick={handleListenClick}
          aria-expanded={openPanel === "audio"}
        >
          {tts.status === "playing" ? (
            <PauseCircleIcon size={24} />
          ) : (
            <PlayCircleIcon size={24} />
          )}
          <span>Ouvir</span>
        </button>

        <button
          type="button"
          className={`reader-toolbar__btn ${
            openPanel === "font" ? "reader-toolbar__btn--selected" : ""
          }`}
          onClick={() => togglePanel("font")}
          aria-expanded={openPanel === "font"}
        >
          <span className="reader-toolbar__aa" aria-hidden="true">
            Aa
          </span>
          <span>Fonte</span>
        </button>

        <button
          type="button"
          className={`reader-toolbar__btn ${
            openPanel === "theme" ? "reader-toolbar__btn--selected" : ""
          }`}
          onClick={() => togglePanel("theme")}
          aria-expanded={openPanel === "theme"}
        >
          <PaletteIcon size={21} />
          <span>Fundo</span>
        </button>

        <button
          type="button"
          className={`reader-toolbar__btn ${
            openPanel === "spacing" ? "reader-toolbar__btn--selected" : ""
          }`}
          onClick={() => togglePanel("spacing")}
          aria-expanded={openPanel === "spacing"}
        >
          <SpacingIcon size={21} />
          <span>Espaçamento</span>
        </button>

        <button
          type="button"
          className={`reader-toolbar__btn ${
            openPanel === "more" ? "reader-toolbar__btn--selected" : ""
          }`}
          onClick={() => togglePanel("more")}
          aria-expanded={openPanel === "more"}
        >
          <MoreHorizontalIcon size={21} />
          <span>Mais</span>
        </button>
      </div>

      {openPanel === "audio" && (
        <div className="reader-popover" role="region" aria-label="Controles de leitura em áudio">
          {!tts.isSupported ? (
            <p className="reader-popover__warning" role="alert">
              Seu navegador não oferece suporte à leitura em voz alta (Web Speech API).
              Experimente utilizar Chrome, Edge ou Safari atualizados.
            </p>
          ) : (
            <div className="reader-popover__audio-grid">
              <div className="reader-popover__audio-buttons">
                <button
                  type="button"
                  className="reader-audio-btn reader-audio-btn--primary"
                  onClick={tts.togglePlayPause}
                >
                  {tts.status === "playing"
                    ? "Pausar"
                    : tts.status === "paused"
                    ? "Continuar"
                    : "Reproduzir"}
                </button>
                <button
                  type="button"
                  className="reader-audio-btn"
                  onClick={tts.stop}
                  disabled={tts.status === "idle"}
                >
                  <StopSquareIcon size={14} />
                  <span>Parar</span>
                </button>
              </div>

              <label className="reader-control">
                <span className="reader-control__label">Voz</span>
                <select
                  className="reader-control__select"
                  value={tts.selectedVoiceURI}
                  onChange={(e) => tts.setSelectedVoiceURI(e.target.value)}
                >
                  {tts.voices.length === 0 ? (
                    <option value="">Voz padrão do navegador</option>
                  ) : (
                    tts.voices.map((voice) => (
                      <option key={voice.voiceURI} value={voice.voiceURI}>
                        {voice.name} ({voice.lang})
                      </option>
                    ))
                  )}
                </select>
              </label>

              <label className="reader-control">
                <span className="reader-control__label">
                  Velocidade: <strong>{tts.rate.toFixed(1)}x</strong>
                </span>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={tts.rate}
                  onChange={(e) => tts.setRate(Number(e.target.value))}
                  className="reader-control__range"
                />
              </label>
            </div>
          )}
        </div>
      )}

      {openPanel === "font" && (
        <div className="reader-popover" role="region" aria-label="Configurações de fonte">
          <div className="reader-popover__section">
            <span className="reader-control__label">Tipografia Inclusiva</span>
            <div className="reader-font-options">
              {FONT_OPTIONS.map((font) => (
                <button
                  key={font.id}
                  type="button"
                  className={`reader-font-chip ${
                    settings.fontId === font.id ? "reader-font-chip--active" : ""
                  }`}
                  style={{ fontFamily: font.family }}
                  onClick={() => onUpdateSetting("fontId", font.id)}
                  aria-pressed={settings.fontId === font.id}
                >
                  <strong>{font.label}</strong>
                  <small>{font.description}</small>
                </button>
              ))}
            </div>
          </div>

          <label className="reader-control">
            <span className="reader-control__label">
              Tamanho da fonte: <strong>{settings.fontSize}px</strong>
            </span>
            <input
              type="range"
              min="16"
              max="32"
              step="1"
              value={settings.fontSize}
              onChange={(e) => onUpdateSetting("fontSize", Number(e.target.value))}
              className="reader-control__range"
            />
          </label>
        </div>
      )}

      {openPanel === "theme" && (
        <div className="reader-popover" role="region" aria-label="Filtro de cor de fundo">
          <span className="reader-control__label">
            Filtro de cor de fundo (baixo estresse visual)
          </span>
          <div className="reader-theme-swatches">
            {READER_THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                className={`reader-theme-swatch ${
                  settings.themeId === theme.id ? "reader-theme-swatch--active" : ""
                }`}
                onClick={() => onUpdateSetting("themeId", theme.id)}
                aria-pressed={settings.themeId === theme.id}
              >
                <span
                  className="reader-theme-swatch__circle"
                  style={{ backgroundColor: theme.bg, color: theme.text }}
                  aria-hidden="true"
                >
                  Aa
                </span>
                <span>{theme.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {openPanel === "spacing" && (
        <div className="reader-popover" role="region" aria-label="Espaçamento do texto">
          <div className="reader-popover__two-col">
            <label className="reader-control">
              <span className="reader-control__label">
                Espaçamento entre letras:{" "}
                <strong>{settings.letterSpacing.toFixed(2)}em</strong>
              </span>
              <input
                type="range"
                min="0"
                max="0.18"
                step="0.01"
                value={settings.letterSpacing}
                onChange={(e) =>
                  onUpdateSetting("letterSpacing", Number(e.target.value))
                }
                className="reader-control__range"
              />
            </label>

            <label className="reader-control">
              <span className="reader-control__label">
                Espaçamento entre linhas:{" "}
                <strong>{settings.lineHeight.toFixed(1)}</strong>
              </span>
              <input
                type="range"
                min="1.4"
                max="2.6"
                step="0.1"
                value={settings.lineHeight}
                onChange={(e) =>
                  onUpdateSetting("lineHeight", Number(e.target.value))
                }
                className="reader-control__range"
              />
            </label>
          </div>
        </div>
      )}

      {openPanel === "more" && (
        <div className="reader-popover" role="region" aria-label="Mais ajustes de leitura">
          <div className="reader-popover__two-col">
            <label className="reader-control">
              <span className="reader-control__label">
                Altura da faixa de foco: <strong>{settings.focusMaskHeight}px</strong>
              </span>
              <input
                type="range"
                min="64"
                max="220"
                step="6"
                value={settings.focusMaskHeight}
                onChange={(e) =>
                  onUpdateSetting("focusMaskHeight", Number(e.target.value))
                }
                className="reader-control__range"
              />
            </label>

            <div className="reader-popover__reset-wrap">
              <button
                type="button"
                className="reader-audio-btn"
                onClick={onResetSettings}
              >
                Restaurar padrão ergonômico
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ReaderToolbar;
