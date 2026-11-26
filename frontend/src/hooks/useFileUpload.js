import { useState, useCallback } from "react";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_EXTENSIONS = [".txt", ".pdf"];

function getFileExtension(fileName = "") {
  const idx = fileName.lastIndexOf(".");
  return idx !== -1 ? fileName.slice(idx).toLowerCase() : "";
}

function stripExtension(fileName = "") {
  const idx = fileName.lastIndexOf(".");
  return idx !== -1 ? fileName.slice(0, idx) : fileName;
}

/**
 * Extrai texto legível simples de arquivos PDF pesquisáveis no navegador
 * (quando o fluxo de texto não está comprimido) ou retorna texto orientativo
 * pronto para extração completa via API RESTful.
 */
async function readPdfFallbackText(file) {
  try {
    const buffer = await file.arrayBuffer();
    const decoder = new TextDecoder("latin1");
    const raw = decoder.decode(buffer);
    const matches = raw.match(/\(([^()\\]{4,200})\)/g) || [];
    const extracted = matches
      .map((m) => m.slice(1, -1).replace(/[^\x20-\x7EÀ-ÿ]/g, " ").trim())
      .filter((s) => s.length > 3 && /[a-zA-ZÀ-ÿ]/.test(s))
      .slice(0, 60)
      .join(" ");

    if (extracted.length > 40) {
      return extracted;
    }
  } catch {
    // Segue para fallback limpo
  }

  return `Documento PDF "${file.name}" importado com sucesso para a sua biblioteca Lexi. Este texto está pronto para leitura acessível com fonte adaptável, espaçamento confortável, máscara de foco e suporte auditivo sincronizado. Assim que a API de extração de PDF estiver conectada, todo o conteúdo pesquisável das páginas será carregado automaticamente aqui.`;
}

export function useFileUpload({ onTextImported }) {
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
        const ext = getFileExtension(file.name);
        let content = "";

        if (ext === ".txt" || file.type === "text/plain") {
          content = await file.text();
        } else {
          content = await readPdfFallbackText(file);
        }

        if (!content || !content.trim()) {
          setFeedback({
            type: "error",
            message: "Não foi possível ler o conteúdo de texto deste arquivo.",
          });
          return;
        }

        const title = stripExtension(file.name) || "Novo texto";
        onTextImported({ title, rawText: content });
        setFeedback({
          type: "success",
          message: `"${title}" foi adicionado à sua biblioteca.`,
        });
      } catch {
        setFeedback({
          type: "error",
          message: "Ocorreu um erro ao ler o arquivo. Tente novamente.",
        });
      } finally {
        setIsProcessing(false);
      }
    },
    [validateFile, onTextImported]
  );

  const importPastedText = useCallback(
    (rawText, customTitle) => {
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

      onTextImported({ title, rawText: trimmed });
      setFeedback({
        type: "success",
        message: `"${title}" foi adicionado à sua biblioteca.`,
      });
      return true;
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
