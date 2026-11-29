import api from "./api";

export async function listTexts() {
  const { data } = await api.get("/textos");
  return data;
}

export async function getText(id) {
  const { data } = await api.get(`/textos/${id}`);
  return { id: data.id, title: data.titulo, pages: splitRawTextIntoPages(data.texto) };
}

export async function saveText({ title, rawText }) {
  const { data } = await api.post("/textos", { titulo: title, texto: rawText });
  return data;
}

export async function uploadFile(file) {
  const form = new FormData();
  form.append("arquivo", file);
  const { data } = await api.post("/textos/arquivos", form);
  return data;
}

export function setTextState(id, field, active) {
  return api.put(`/textos/${id}/${field}`, { ativo: active });
}

export function deleteText(id) {
  return api.delete(`/textos/${id}`);
}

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
