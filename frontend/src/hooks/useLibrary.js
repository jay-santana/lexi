import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import {
  deleteLibraryText,
  fetchTextsFromApi,
  loadStoredTexts,
  updateLibraryTextState,
  saveLibraryText,
  saveStoredTexts,
  splitRawTextIntoPages,
} from "../services/textService";

const CARD_ACCENTS = ["teal", "amber", "purple", "blue"];

export function useLibrary(mode) {
  const [texts, setTexts] = useState(() => loadStoredTexts());
  // Mantém documentos do servidor em memória e preserva os textos locais antigos.
  const [documents, setDocuments] = useState([]);
  const removedIds = useRef(new Set());
  const [libraryError, setLibraryError] = useState("");
function toLibraryItem({ id, titulo, dataAdicao, favorito, lido, temArquivo }) {
  return {
    id,
    title: titulo,
    progress: lido ? 100 : 0,
    accent: CARD_ACCENTS[id % CARD_ACCENTS.length],
    favorite: Boolean(favorito),
    completed: Boolean(lido),
    hasFile: Boolean(temArquivo),
    updatedAt: dataAdicao,
  };
}

export function useLibrary() {
  const [texts, setTexts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingId, setPendingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [sortBy, setSortBy] = useState("recent");

  useEffect(() => {
    if (mode === "guest") saveStoredTexts(texts);
  }, [mode, texts]);

  useEffect(() => {
    if (mode !== "account") return;

    // Cancela a listagem ao sair da página para descartar respostas antigas.
    const controller = new AbortController();
    fetchTextsFromApi(controller.signal)
      .then((saved) => {
        if (controller.signal.aborted) return;
        // Descarta registros excluídos enquanto a listagem inicial estava em trânsito.
        const available = saved.filter((item) => !removedIds.current.has(item.id));
        setDocuments((current) => [
          ...current,
          ...available.filter((item) => !current.some((document) => document.id === item.id)),
        ]);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setLibraryError(error.response?.status === 401
            ? "Sua sessão expirou. Entre novamente para ver seus documentos."
            : "Não foi possível carregar os documentos do servidor.");
        }
      });
    return () => controller.abort();
  }, [mode]);

  const addDocument = useCallback((document) => {
    // Evita repetir um arquivo já recebido pela listagem inicial.
    setDocuments((current) => [document, ...current.filter((item) => item.id !== document.id)]);
  }, []);

  async function changeDocumentState(item, field, active, updates) {
    setLibraryError("");
    try {
      // Atualiza o cartão depois que o servidor salvar o novo estado.
      await updateLibraryTextState(item.id, field, active);
      setDocuments((current) => current.map((document) =>
        document.id === item.id ? { ...document, ...updates } : document
      ));
    } catch {
      setLibraryError("Não foi possível atualizar o documento.");
    }
  }

  const addText = useCallback(async ({ title, rawText }) => {
    // Com sessão aberta, vincula o texto colado ao usuário pelo backend.
    if (mode === "account") {
      const document = await saveLibraryText(title, rawText);
      addDocument(document);
      return document;
    }

    const pages = splitRawTextIntoPages(rawText);
    const newItem = {
      id: `texto-${Date.now()}`,
      title,
      chapterLabel: "Capítulo 1",
      progress: 0,
      accent: CARD_ACCENTS[Math.floor(Math.random() * CARD_ACCENTS.length)],
      favorite: false,
      completed: false,
      updatedAt: new Date().toISOString(),
      pages,
    };
    setTexts((prev) => [newItem, ...prev]);
    return newItem;
  }, [mode, addDocument]);

  const toggleFavorite = useCallback((id) => {
    setTexts((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, favorite: !item.favorite } : item
      )
    );
  }, []);

  const toggleCompleted = useCallback((id) => {
    setTexts((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextCompleted = !item.completed;
        return {
          ...item,
          completed: nextCompleted,
          progress: nextCompleted ? 100 : Math.min(item.progress, 90),
        };
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function removeText(id) {
    setLibraryError("");

    // IDs de textos locais são strings e só existem no armazenamento do navegador.
    if (typeof id === "string") {
      setTexts((previous) => previous.filter((item) => item.id !== id));
      return;
    }

    try {
      // O cartão só sai da lista depois da confirmação da API.
      await deleteLibraryText(id);
    } catch (error) {
      // Se o documento já sumiu do servidor, atualiza o cartão desatualizado.
      if (error.response?.status !== 404) {
        setLibraryError(error.response?.status === 401
          ? "Entre na sua conta para remover este documento."
          : "Não foi possível remover o documento. Tente novamente.");
        return;
      }
    }
    removedIds.current.add(id);
    setDocuments((current) => current.filter((item) => item.id !== id));
  }
  const addText = useCallback((data) => {
    setTexts((previous) => [toLibraryItem(data), ...previous]);
  }, []);

  async function updateText(item, field) {
    const isFavorite = field === "favorito";
    const active = isFavorite ? !item.favorite : !item.completed;
    setPendingId(item.id);
    setError("");
    try {
      await setTextState(item.id, field, active);
      setTexts((previous) => previous.map((current) => current.id === item.id
        ? { ...current, ...(isFavorite
          ? { favorite: active }
          : { completed: active, progress: active ? 100 : 0 }) }
        : current));
    } catch (error) {
      setError(error.response?.data?.detail || "Não foi possível atualizar o texto.");
    } finally {
      setPendingId(null);
    }
  }

  async function removeText(id) {
    if (!window.confirm("Remover este documento da sua Biblioteca?")) return;
    setPendingId(id);
    setError("");
    try {
      await deleteText(id);
      setTexts((previous) => previous.filter((item) => item.id !== id));
    } catch (error) {
      setError(error.response?.data?.detail || "Não foi possível remover o texto.");
    } finally {
      setPendingId(null);
    }
  }

  const filteredTexts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    // O acervo local de demonstração só aparece após confirmar o modo visitante.
    const visibleTexts = mode === "account" ? documents : mode === "guest" ? texts : [];
    return visibleTexts
      .filter((item) => {
        if (activeFilter === "favorites" && !item.favorite) return false;
        if (activeFilter === "completed" && !item.completed && item.progress < 100)
          return false;
        if (query && !item.title.toLowerCase().includes(query)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "title") {
          return a.title.localeCompare(b.title, "pt-BR");
        }
        if (sortBy === "progress") {
          return b.progress - a.progress;
        }
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [mode, documents, texts, searchQuery, activeFilter, sortBy]);

  return {
    loading,
    error,
    pendingId,
    filteredTexts,
    searchQuery,
    setSearchQuery,
    activeFilter,
    setActiveFilter,
    sortBy,
    setSortBy,
    addText,
    addDocument,
    libraryError,
    // Mantém as ações locais e encaminha mudanças dos documentos para a API.
    toggleFavorite: (item) => typeof item.id === "string"
      ? toggleFavorite(item.id)
      : changeDocumentState(item, "favorito", !item.favorite, { favorite: !item.favorite }),
    toggleCompleted: (item) => typeof item.id === "string"
      ? toggleCompleted(item.id)
      : changeDocumentState(item, "leitura", !item.completed, {
          completed: !item.completed,
          progress: item.completed ? 0 : 100,
        }),
    removeText,
  };
}
