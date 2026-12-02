import { apiKey } from "../../utils/api-key";

/** Sem "use client": é usado também no servidor (generateMetadata das páginas de detalhe). */
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

/** Monta a URL no mesmo formato usado no restante do projeto. */
export function buildTmdbUrl(
  endpoint: string,
  params: Record<string, string> = {},
) {
  const search = new URLSearchParams({
    api_key: apiKey ?? "",
    language: "pt-BR",
    ...params,
  });
  return `${TMDB_BASE_URL}/${endpoint}?${search.toString()}`;
}

