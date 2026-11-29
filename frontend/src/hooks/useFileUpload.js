
import { useState, useCallback } from "react";
import { uploadLibraryFile } from "../services/textService";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [".txt", ".pdf"];

function validateFile(file) {
  if (!file) {
    return "Selecione um arquivo.";
  }

  const extension = file.name
    .slice(file.name.lastIndexOf("."))
    .toLowerCase();

  if (!ALLOWED_EXTENSIONS.includes(extension)) {
    return "Formato inválido. Envie apenas arquivos TXT ou PDF.";
  }

  if (file.size === 0) {
    return "O arquivo selecionado está vazio.";
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return "O limite máximo é de 10 MB.";
  }

  return null;
}

export function useFileUpload({ onTextImported, onFileImported }) {
  const [isDragging, setIsDragging] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const processFile = useCallback(
    async (file) => {
      const errorMessage = validateFile(file);

      if (errorMessage) {
        setFeedback({ type: "error", message: errorMessage });
        return false;
      }

      if (isProcessing) return false;

      setIsProcessing(true);
      setFeedback(null);

      try {
        // O arquivo é enviado ao Java e persistido no banco.
        const document = await uploadLibraryFile(file);

        // Atualiza a biblioteca somente após a resposta do servidor.
        onFileImported(document);

        setFeedback({
          type: "success",
          message: `"${document.title}" foi adicionado à sua biblioteca.`,
        });

        return true;
      } catch (error) {
        setFeedback({
          type: "error",
          message:
            error.response?.status === 401
              ? "Entre na sua conta para enviar arquivos."
              : error.response?.data?.detail ||
                "Não foi possível importar o arquivo.",
        });

        return false;
      } finally {
        setIsProcessing(false);
      }
    },
    [isProcessing, onFileImported]
  );

  const importPastedText = useCallback(
    async (rawText, customTitle) => {
      const trimmed = (rawText || "").trim();

      if (!trimmed) {
        setFeedback({
          type: "error",
          message: "Digite ou cole um texto antes de adicionar à biblioteca.",
        });
        return false;
      }

      if (isProcessing) return false;

      const firstLine = trimmed.split(/\n+/)[0].slice(0, 42);

      const title =
        customTitle?.trim() ||
        (firstLine.length >= 42 ? `${firstLine}...` : firstLine) ||
        "Texto colado";

      setIsProcessing(true);
      setFeedback(null);

      try {
        // O callback addText realiza o POST para o backend Java.
        const document = await onTextImported({
          title,
          rawText: trimmed,
        });

        setFeedback({
          type: "success",
          message: `"${document.title}" foi adicionado à sua biblioteca.`,
        });

        return true;
      } catch (error) {
        setFeedback({
          type: "error",
          message:
            error.response?.status === 401
              ? "Sua sessão expirou. Entre novamente para salvar o texto."
              : error.response?.data?.detail ||
                error.message ||
                "Não foi possível salvar o texto.",
        });

        return false;
      } finally {
        setIsProcessing(false);
      }
    },
    [isProcessing, onTextImported]
  );

  const clearFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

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
