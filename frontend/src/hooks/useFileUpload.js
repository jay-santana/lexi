import { useState, useCallback } from "react";
import { uploadLibraryFile } from "../services/textService";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_EXTENSIONS = [".txt", ".pdf"];

function getFileExtension(fileName = "") {
  const idx = fileName.lastIndexOf(".");
  return idx !== -1 ? fileName.slice(idx).toLowerCase() : "";
}

export function useFileUpload({ onTextImported, onFileImported }) {
  const [isDragging, setIsDragging] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: "error" | "success", message: string }
  const [isProcessing, setIsProcessing] = useState(false);

  const validateFile = useCallback((file) => {
    if (!file) {
      return "Nenhum arquivo selecionado.";
    }

    const ext = getFileExtension(file.name);
    const validType =
      ALLOWED_EXTENSIONS.includes(ext) ||
      file.type === "text/plain" ||
      file.type === "application/pdf";

    if (!validType) {
      return "Formato inválido. Envie apenas arquivos .txt ou .pdf pesquisáveis.";
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      return `Arquivo muito grande (${sizeMb} MB). O limite máximo permitido é de 10 MB.`;
    }

    if (file.size === 0) {
      return "O arquivo selecionado está vazio.";
    }

    return null;
  }, []);

  const processFile = useCallback(
    async (file) => {
      const errorMsg = validateFile(file);
      if (errorMsg) {
        setFeedback({ type: "error", message: errorMsg });
        return;
      }

      setIsProcessing(true);
      setFeedback(null);

      try {
        // Adiciona o cartão somente quando a API devolver o documento salvo.
        const document = await uploadLibraryFile(file);
        onFileImported(document);
        setFeedback({
          type: "success",
          message: `"${document.title}" foi adicionado à sua biblioteca.`,
        });
      } catch (error) {
        setFeedback({
          type: "error",
          message: error.response?.status === 401
            ? "Entre na sua conta para enviar arquivos."
            : error.response?.data?.detail || "Não foi possível importar o arquivo.",
        });
      } finally {
        setIsProcessing(false);
      }
    },
    [validateFile, onFileImported]
  );

  const importPastedText = useCallback(
    async (rawText, customTitle) => {
      const trimmed = rawText.trim();
      if (!trimmed) {
        setFeedback({
          type: "error",
          message: "Cole algum texto antes de adicionar à biblioteca.",
        });
        return false;
      }

      const firstLine = trimmed.split(/\n+/)[0].slice(0, 42);
      const title =
        (customTitle && customTitle.trim()) ||
        (firstLine.length >= 42 ? `${firstLine}...` : firstLine) ||
        "Texto colado";

      setIsProcessing(true);
      setFeedback(null);
      try {
        // Aguarda a gravação na conta antes de limpar o texto informado.
        const document = await onTextImported({ title, rawText: trimmed });
        setFeedback({
          type: "success",
          message: `"${document.title}" foi adicionado à sua biblioteca.`,
        });
        return true;
      } catch (error) {
        setFeedback({
          type: "error",
          message: error.response?.status === 401
            ? "Sua sessão expirou. Entre novamente para salvar o texto."
            : error.response?.data?.detail || "Não foi possível salvar o texto.",
        });
        return false;
      } finally {
        setIsProcessing(false);
      }
    },
    [onTextImported]
  );

  const clearFeedback = useCallback(() => setFeedback(null), []);

  return {
    isDragging,
    setIsDragging,
    feedback,
    clearFeedback,
    isProcessing,
    processFile,
    importPastedText,
  };
}
