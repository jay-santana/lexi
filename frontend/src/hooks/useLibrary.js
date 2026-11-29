
import { useState, useCallback, useEffect } from "react";
import {
  fetchTextsFromApi,
  saveLibraryText,
  deleteLibraryText,
  renameLibraryText,
} from "../services/textService";

const CARD_ACCENTS = ["teal", "amber", "purple", "blue"];

function normalizeDocument(document, index = 0) {
  return {
    id: document.id,
    title: document.title ?? document.titulo ?? "Documento sem título",
    updatedAt: document.updatedAt ?? document.dataAdicao,
    accent: CARD_ACCENTS[index % CARD_ACCENTS.length],
    hasFile: Boolean(document.hasFile ?? document.temArquivo),
    favorite: false,
    completed: false,
    progress: 0,
  };
}

export function useLibrary(mode) {
  const [texts, setTexts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [libraryError, setLibraryError] = useState("");
  const [pendingId, setPendingId] = useState(null);

  // READ: carrega os documentos pertencentes à sessão autenticada.
  useEffect(() => {
    if (mode !== "account") {
      setTexts([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setLibraryError("");

    fetchTextsFromApi(controller.signal)
      .then((documents) => {
        if (controller.signal.aborted) return;
        setTexts(documents.map(normalizeDocument));
      })
      .catch((error) => {
        if (controller.signal.aborted) return;

        setLibraryError(
          error.response?.status === 401
            ? "Sua sessão expirou. Entre novamente."
            : "Não foi possível carregar seus documentos."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [mode]);

  // CREATE: salva texto digitado no banco através do backend.
  const addText = useCallback(async ({ title, rawText }) => {
    if (mode !== "account") {
      throw new Error("Entre na sua conta para salvar documentos.");
    }

    const document = await saveLibraryText(title, rawText);
    const item = normalizeDocument(document);

    setTexts((current) => [
      item,
      ...current.filter((text) => text.id !== item.id),
    ]);

    return item;
  }, [mode]);

  // Atualiza a biblioteca após uma importação confirmada pelo servidor.
  const addDocument = useCallback((document) => {
    const item = normalizeDocument(document);

    setTexts((current) => [
      item,
      ...current.filter((text) => text.id !== item.id),
    ]);
  }, []);

  // UPDATE: renomeia o documento no banco.
  const renameText = useCallback(async (id, title) => {
    setPendingId(id);
    setLibraryError("");

    try {
      await renameLibraryText(id, title);

      setTexts((current) =>
        current.map((item) =>
          item.id === id ? { ...item, title } : item
        )
      );
    } catch (error) {
      setLibraryError(
        error.response?.data?.detail ||
        "Não foi possível renomear o documento."
      );
      throw error;
    } finally {
      setPendingId(null);
    }
  }, []);

  // DELETE: remove o documento no banco.
  const removeText = useCallback(async (id) => {
    setPendingId(id);
    setLibraryError("");

    try {
      await deleteLibraryText(id);

      setTexts((current) =>
        current.filter((item) => item.id !== id)
      );
    } catch (error) {
      setLibraryError(
        error.response?.data?.detail ||
        "Não foi possível remover o documento."
      );
      throw error;
    } finally {
      setPendingId(null);
    }
  }, []);

  return {
    texts,
    filteredTexts: texts,
    loading,
    error: libraryError,
    libraryError,
    pendingId,
    addText,
    addDocument,
    removeText,
    renameText,

    // Compatibilidade temporária com a página antiga.
    // Esses recursos serão retirados da interface na próxima etapa.
    searchQuery: "",
    setSearchQuery: () => {},
    activeFilter: "all",
    setActiveFilter: () => {},
    sortBy: "recent",
    setSortBy: () => {},
    toggleFavorite: () => {},
    toggleCompleted: () => {},
    updateText: () => {},
  };
}
