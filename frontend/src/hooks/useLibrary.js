import { useState, useMemo, useCallback, useEffect } from "react";
import { deleteText, listTexts, setTextState } from "../services/textService";

const CARD_ACCENTS = ["teal", "amber", "purple", "blue"];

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
    let active = true;
    listTexts()
      .then((data) => { if (active) setTexts(data.map(toLibraryItem)); })
      .catch((error) => {
        if (active) setError(error.response?.data?.detail || "Não foi possível carregar os textos.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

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

    return texts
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
  }, [texts, searchQuery, activeFilter, sortBy]);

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
    updateText,
    removeText,
  };
}
