/**
 * Estado da busca na URL: /search?q=duna&type=movie&page=2
 * `type` e `page` só aparecem quando diferem do padrão, para URLs curtas.
 */
export const SEARCH_TYPES = ["all", "movie", "tv", "person"] as const;
export type SearchType = (typeof SEARCH_TYPES)[number];

export const SEARCH_TYPE_LABELS: Record<SearchType, string> = {
  all: "Todos",
  movie: "Filmes",
  tv: "Séries",
  person: "Pessoas",
};

/** Endpoint do TMDB por aba (os mesmos da busca antiga: search/multi, search/movie…). */
export const SEARCH_ENDPOINTS: Record<SearchType, string> = {
  all: "search/multi",
  movie: "search/movie",
  tv: "search/tv",
  person: "search/person",
};

/** O TMDB não devolve páginas acima de 500. */
export const SEARCH_MAX_PAGE = 500;

export interface SearchState {
  query: string;
  type: SearchType;
  page: number;
}

interface SearchParamsLike {
  get(name: string): string | null;
}

type RawParam = string | string[] | null | undefined;

function first(value: RawParam) {
  return Array.isArray(value) ? value[0] ?? null : value ?? null;
}

function isSearchType(value: string | null): value is SearchType {
  return SEARCH_TYPES.some((type) => type === value);
}

export function normalizeQuery(value: string) {
  return value.trim().replace(/\s+/g, " ").slice(0, 100);
}

/** Aceita tanto URLSearchParams (client) quanto o objeto `searchParams` do servidor. */
export function parseSearchState(
  params: SearchParamsLike | Record<string, RawParam>,
): SearchState {
  const get = (name: string) =>
    "get" in params && typeof params.get === "function"
      ? (params as SearchParamsLike).get(name)
      : first((params as Record<string, RawParam>)[name]);

  const type = get("type");
  const rawPage = get("page");
  const page = rawPage && /^\d+$/.test(rawPage) ? Number(rawPage) : 1;

  return {
    query: normalizeQuery(get("q") ?? ""),
    type: isSearchType(type) ? type : "all",
    page: Number.isSafeInteger(page) && page > 0 ? Math.min(page, SEARCH_MAX_PAGE) : 1,
  };
}

export function searchHref({ query, type, page }: SearchState) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (type !== "all") params.set("type", type);
  if (query && page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `/search?${search}` : "/search";
}
