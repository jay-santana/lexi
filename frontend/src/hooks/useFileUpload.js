import { useState } from "react";
import { saveText, uploadFile } from "../services/textService";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export function useFileUpload({ onTextImported }) {
  const [isDragging, setIsDragging] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  function showError(message) {
    setFeedback({ type: "error", message });
    return false;
  }

  async function submit(save) {
    if (isProcessing) return false;
    setIsProcessing(true);
    setFeedback(null);

    try {
      const item = await save();
      onTextImported(item);
      setFeedback({ type: "success", message: `"${item.titulo}" foi adicionado à sua biblioteca.` });
      return true;
    } catch (error) {
      return showError(error.response?.data?.detail || "Não foi possível confirmar o salvamento. Confira sua Biblioteca.");
    } finally {
      setIsProcessing(false);
    }
  }

  function processFile(file) {
    if (!/\.(txt|pdf)$/i.test(file.name)) {
      return showError("Formato inválido. Envie apenas arquivos .txt ou .pdf pesquisáveis.");
    }
    if (file.size > MAX_FILE_SIZE) return showError("O limite máximo é de 10 MB.");
    if (file.size === 0) return showError("O arquivo selecionado está vazio.");
    return submit(() => uploadFile(file));
  }

  function importPastedText(rawText, customTitle) {
    if (!rawText.trim()) return showError("Cole algum texto antes de adicionar à biblioteca.");
    return submit(() => saveText({ title: customTitle.trim(), rawText }));
  }

  return {
    isDragging,
    setIsDragging,
    feedback,
    clearFeedback: () => setFeedback(null),
    isProcessing,
    processFile,
    importPastedText,
  };
}
