import api from "./api";

// Converte o documento recebido do Java para o formato dos cartões.
function toLibraryItem(document) {
  return {
    id: document.id,
    title: document.titulo,
    updatedAt: document.dataAdicao,
    favorite: false,
    completed: false,
    progress: 0,
    hasFile: Boolean(document.temArquivo),
    accent: "teal",
  };
}

// Divide o conteúdo recebido do banco em páginas para o leitor.
export function splitRawTextIntoPages(rawText, sentencesPerPage = 5) {
  const cleaned = (rawText || "")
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
    return [["Documento sem conteúdo textual."]];
  }

  const pages = [];

  for (let i = 0; i < sentences.length; i += sentencesPerPage) {
    pages.push(sentences.slice(i, i + sentencesPerPage));
  }

  return pages;
}

// READ: lista os documentos do usuário autenticado.
export async function fetchTextsFromApi(signal) {
  const { data } = await api.get("/textos", {
    withCredentials: true,
    signal,
  });

  return data.map(toLibraryItem);
}

// CREATE: salva um texto digitado.
export async function saveLibraryText(title, text) {
  const { data } = await api.post(
    "/textos",
    {
      titulo: title,
      texto: text,
    },
    { withCredentials: true }
  );

  return toLibraryItem(data);
}

// CREATE: envia arquivo TXT ou PDF para o backend.
export async function uploadLibraryFile(file) {
  const formData = new FormData();
  formData.append("arquivo", file);

  const { data } = await api.post("/textos/arquivos", formData, {
    withCredentials: true,
  });

  return toLibraryItem(data);
}

// READ: busca o conteúdo completo para abrir no leitor.
export async function fetchLibraryText(id, signal) {
  const { data } = await api.get(`/textos/${id}`, {
    withCredentials: true,
    signal,
  });

  return {
    id: data.id,
    title: data.titulo,
    pages: splitRawTextIntoPages(data.texto),
  };
}

// UPDATE: altera o título do documento.
export async function renameLibraryText(id, title) {
  await api.put(
    `/textos/${id}/titulo`,
    { titulo: title },
    { withCredentials: true }
  );
}

// DELETE: exclui o documento da biblioteca.
export async function deleteLibraryText(id) {
  await api.delete(`/textos/${id}`, {
    withCredentials: true,
  });
}

// URL para baixar o arquivo original.
export function fileDownloadUrl(id) {
  return api.getUri({
    url: `/textos/${id}/arquivo`,
  });
}
