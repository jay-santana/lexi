import { useRef, useState } from "react";
import { UploadCloudIcon } from "../Icons/Icons";
import { useFileUpload } from "../../hooks/useFileUpload";
import "./UploadDropzone.css";

function UploadDropzone({ onTextImported, onFileImported }) {
  const fileInputRef = useRef(null);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pasteTitle, setPasteTitle] = useState("");
  const [pasteContent, setPasteContent] = useState("");

  const {
    isDragging,
    setIsDragging,
    feedback,
    clearFeedback,
    isProcessing,
    processFile,
    importPastedText,
  } = useFileUpload({ onTextImported, onFileImported });

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    }
    event.target.value = "";
  };

  const handlePasteSubmit = async (event) => {
    event.preventDefault();
    if (isProcessing) return;
    const ok = await importPastedText(pasteContent, pasteTitle);
    if (ok) {
      setPasteTitle("");
      setPasteContent("");
      setShowPasteBox(false);
    }
  };

  return (
    <section
      className={`upload-dropzone ${isDragging ? "upload-dropzone--dragging" : ""}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      aria-label="Área de envio de arquivos e textos"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.pdf,text/plain,application/pdf"
        className="sr-only"
        onChange={handleFileChange}
        aria-label="Selecionar arquivo .txt ou .pdf"
      />

      <div className="upload-dropzone__icon">
        <UploadCloudIcon size={56} />
      </div>

      <p className="upload-dropzone__title">
        Arraste um PDF ou cole um texto aqui
      </p>
      <p className="upload-dropzone__hint">
        Aceita arquivos .txt e .pdf pesquisáveis (máx. 10 MB)
      </p>

      <div className="upload-dropzone__actions">
        <button
          type="button"
          className="upload-dropzone__btn"
          onClick={() => {
            clearFeedback();
            fileInputRef.current?.click();
          }}
          disabled={isProcessing}
        >
          {isProcessing ? "Processando..." : "Selecionar arquivo"}
        </button>

        <button
          type="button"
          className="upload-dropzone__paste-toggle"
          onClick={() => {
            clearFeedback();
            setShowPasteBox((prev) => !prev);
          }}
        >
          {showPasteBox ? "Fechar área de texto" : "Colar texto"}
        </button>
      </div>

      {showPasteBox && (
        <form className="upload-dropzone__paste-form" onSubmit={handlePasteSubmit}>
          <input
            type="text"
            className="upload-dropzone__paste-input"
            placeholder="Título do texto (opcional)"
            maxLength={180}
            disabled={isProcessing}
            value={pasteTitle}
            onChange={(e) => setPasteTitle(e.target.value)}
            aria-label="Título do texto colado"
          />
          <textarea
            className="upload-dropzone__paste-textarea"
            rows={4}
            placeholder="Cole ou digite seu texto aqui..."
            maxLength={50000}
            disabled={isProcessing}
            value={pasteContent}
            onChange={(e) => setPasteContent(e.target.value)}
            aria-label="Conteúdo do texto colado"
            required
          />
          <div className="upload-dropzone__paste-actions">
            <button type="submit" className="upload-dropzone__paste-submit" disabled={isProcessing}>
              Adicionar à biblioteca
            </button>
          </div>
        </form>
      )}

      {feedback && (
        <p
          className={`upload-dropzone__feedback upload-dropzone__feedback--${feedback.type}`}
          role={feedback.type === "error" ? "alert" : "status"}
        >
          {feedback.message}
        </p>
      )}
    </section>
  );
}

export default UploadDropzone;
