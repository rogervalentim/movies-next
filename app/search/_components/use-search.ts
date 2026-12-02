"use client";

import { keepPreviousData, useQueries, useQuery } from "@tanstack/react-query";
import { fetchTmdb } from "@/app/_components/home/use-tmdb";
import type { TmdbListResponse } from "@/app/_components/home/media-adapter";
import { type SearchResultItem, type TmdbSearchResponse, toSearchResult } from "./search-data";
import { SEARCH_ENDPOINTS, SEARCH_MAX_PAGE, SEARCH_TYPES, type SearchType } from "./search-params";

const STALE_TIME = 5 * 60 * 1000;

export interface SearchPage {
  items: SearchResultItem[];
  page: number;
  totalPages: number;
  totalResults: number;
}

function searchQueryOptions(type: SearchType, query: string, page: number) {
  const params = { query, page: String(page), include_adult: "false" };
  return {
    queryKey: ["tmdb", SEARCH_ENDPOINTS[type], params, "search"] as const,
    queryFn: async ({ signal }: { signal: AbortSignal }): Promise<SearchPage> => {
      const data = await fetchTmdb<TmdbSearchResponse>(SEARCH_ENDPOINTS[type], params, signal);
      return {
        items: (data.results ?? [])
          .map((item) => toSearchResult(item, type))
          .filter((item): item is SearchResultItem => item !== null),
        page: data.page ?? page,
        totalPages: Math.min(data.total_pages ?? 1, SEARCH_MAX_PAGE),
        totalResults: data.total_results ?? 0,
      };
    },
    staleTime: STALE_TIME,
  };
}

/** Página de resultados da aba ativa. Mantém a anterior (esmaecida) enquanto a próxima chega. */
export function useSearchResults(type: SearchType, query: string, page: number) {
  return useQuery({
    ...searchQueryOptions(type, query, page),
    enabled: query.length > 0,
    placeholderData: keepPreviousData,
  });
}

/**
 * Total de resultados de cada aba (página 1 de cada busca). A página 1 da aba ativa
 * é a mesma requisição da grade, então sai do cache sem custo extra.
 */
export function useSearchCounts(query: string): Record<SearchType, number | null> {
  const results = useQueries({
    queries: SEARCH_TYPES.map((type) => ({
      ...searchQueryOptions(type, query, 1),
      enabled: query.length > 0,
    })),
  });
  return Object.fromEntries(
    SEARCH_TYPES.map((type, index) => [type, results[index]?.data?.totalResults ?? null]),
  ) as Record<SearchType, number | null>;
}

const FALLBACK_SUGGESTIONS = [
  "Duna",
  "Ainda Estou Aqui",
  "The Last of Us",
  "Divertida Mente",
  "Christopher Nolan",
  "Fernanda Torres",
  "Stranger Things",
  "Pedro Pascal",
];

/** Buscas rápidas: os títulos em alta da semana; se o TMDB falhar, uma lista fixa. */
export function useSearchSuggestions(limit = 8) {
  const query = useQuery({
    queryKey: ["tmdb", "trending/all/week", null, "suggestions"],
    queryFn: async ({ signal }) => {
      const data = await fetchTmdb<TmdbListResponse>("trending/all/week", undefined, signal);
      const titles = (data.results ?? [])
        .map((item) => item.title || item.name)
        .filter((title): title is string => Boolean(title));
      return Array.from(new Set(titles));
    },
    staleTime: 60 * 60 * 1000,
  });

  const live = query.data ?? [];
  return {
    suggestions: (live.length >= 4 ? live : FALLBACK_SUGGESTIONS).slice(0, limit),
    isLoading: query.isPending,
  };
}
