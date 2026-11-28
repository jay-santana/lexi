import api from "./api";
import { INITIAL_LIBRARY_TEXTS } from "../data/mockTexts";

const LIBRARY_STORAGE_KEY = "lexi_library_texts_v1";

/**
 * Serviço de textos preparado para integração futura com API RESTful.
 */
export function loadStoredTexts() {
  try {
    const raw = localStorage.getItem(LIBRARY_STORAGE_KEY);
    if (!raw) return INITIAL_LIBRARY_TEXTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : INITIAL_LIBRARY_TEXTS;
  } catch {
    return INITIAL_LIBRARY_TEXTS;
  }
}

export function saveStoredTexts(texts) {
  try {
    localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(texts));
  } catch {
    // Ignora erros de cota do storage
  }
}

export async function fetchTextsFromApi() {
  try {
    const response = await api.get("/texts");
    if (Array.isArray(response.data) && response.data.length > 0) {
      return response.data;
    }
  } catch {
    // Fallback para dados locais
  }
  return loadStoredTexts();
}

export function splitRawTextIntoPages(rawText, sentencesPerPage = 5) {
  const cleaned = rawText
    .replace(/\r\n/g, "\n")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const sentences = [];
  for (const block of cleaned) {
    const parts = block.match(/[^.!?]+[.!?]*\s*/g) || [block];
    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed) sentences.push(trimmed);
    }
  }

  if (sentences.length === 0) {
    return [["Texto importado pronto para leitura acessível."]];
  }

  const pages = [];
  for (let i = 0; i < sentences.length; i += sentencesPerPage) {
    pages.push(sentences.slice(i, i + sentencesPerPage));
  }
  return pages;
}
