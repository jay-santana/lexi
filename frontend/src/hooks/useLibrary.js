import { useState, useMemo, useCallback, useEffect } from "react";
import {
  loadStoredTexts,
  saveStoredTexts,
  splitRawTextIntoPages,
} from "../services/textService";

const CARD_ACCENTS = ["teal", "amber", "purple", "blue"];

export function useLibrary() {
  const [texts, setTexts] = useState(() => loadStoredTexts());
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all"); // "all" | "favorites" | "completed"
  const [sortBy, setSortBy] = useState("recent"); // "recent" | "progress" | "title"

  useEffect(() => {
    saveStoredTexts(texts);
  }, [texts]);

  const addText = useCallback(({ title, rawText }) => {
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
  }, []);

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
    );
  }, []);

  const removeText = useCallback((id) => {
    setTexts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updateProgress = useCallback((id, progress) => {
    setTexts((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              progress,
              completed: progress >= 100,
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );
  }, []);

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
    texts,
    filteredTexts,
    searchQuery,
    setSearchQuery,
    activeFilter,
    setActiveFilter,
    sortBy,
    setSortBy,
    addText,
    toggleFavorite,
    toggleCompleted,
    removeText,
    updateProgress,
  };
}
