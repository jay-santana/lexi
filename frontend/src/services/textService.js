import api from "./api";

export async function listTexts() {
  const { data } = await api.get("/textos");
  return data;
}

export function loadStoredTexts() {
  try {
    const raw = localStorage.getItem(LIBRARY_STORAGE_KEY);
    if (!raw) return INITIAL_LIBRARY_TEXTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed
      : INITIAL_LIBRARY_TEXTS;
  } catch {
    return INITIAL_LIBRARY_TEXTS;
  }
export async function getText(id) {
  const { data } = await api.get(`/textos/${id}`);
  return { id: data.id, title: data.titulo, pages: splitRawTextIntoPages(data.texto) };
}

export async function saveText({ title, rawText }) {
  const { data } = await api.post("/textos", { titulo: title, texto: rawText });
  return data;
}

// Normaliza o resumo da API para o formato que os cartões já usam.
function toLibraryItem(document) {
  return {
    id: document.id,
    title: document.titulo,
    updatedAt: document.dataAdicao,
    favorite: document.favorito,
    completed: document.lido,
    progress: document.lido ? 100 : 0,
  };
}

// A sessão do servidor identifica a biblioteca do usuário em cada operação.
const session = { withCredentials: true };

export async function fetchTextsFromApi(signal) {
  const { data } = await api.get("/textos", { ...session, signal });
  return data.map(toLibraryItem);
}

export async function saveLibraryText(title, text) {
  // Textos colados com sessão aberta pertencem à mesma conta dos arquivos.
  const { data } = await api.post("/textos", { titulo: title, texto: text }, session);
  return toLibraryItem(data);
}

export async function uploadLibraryFile(file) {
  // O servidor extrai o texto do PDF ou TXT e devolve o ID do registro criado.
  const form = new FormData();
  form.append("arquivo", file);
  const { data } = await api.post("/textos/arquivos", form, session);
  return toLibraryItem(data);
}

export async function fetchLibraryText(id, signal) {
  // Busca o conteúdo ao abrir o leitor para evitar guardar uma cópia no navegador.
  const { data } = await api.get(`/textos/${id}`, { ...session, signal });
  return { ...toLibraryItem(data), pages: splitRawTextIntoPages(data.texto) };
}

export async function deleteLibraryText(id) {
  // Só resolve após o servidor confirmar a exclusão do registro.
  await api.delete(`/textos/${id}`, session);
}

export async function updateLibraryTextState(id, field, active) {
  // Mantém favoritos e leituras dos documentos da API após recarregar a página.
  await api.put(`/textos/${id}/${field}`, { ativo: active }, session);
export function fileDownloadUrl(id) {
  return api.getUri({ url: `/textos/${id}/arquivo` });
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
