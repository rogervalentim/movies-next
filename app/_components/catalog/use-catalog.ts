"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  type MediaCardData,
  type MediaType,
  type TmdbListResponse,
  toMediaCardData,
} from "../home/media-adapter";
import { fetchTmdb } from "../home/use-tmdb";
import type { CatalogConfig } from "./catalog-config";
import { type CatalogFilters, MAX_PAGE, toTmdbRequest } from "./catalog-filters";

export interface CatalogPage {
  items: MediaCardData[];
  page: number;
  totalPages: number;
  totalResults: number;
}

/**
 * Uma página de lista do TMDB já normalizada para cards. Compartilhada pelo
 * catálogo (/movies, /series) e pelas listas temáticas: a mesma URL cai no mesmo cache.
 */
export function useMediaPage(
  endpoint: string,
  params: Record<string, string> & { page: string },
  mediaType: MediaType,
) {
  return useQuery({
    queryKey: ["tmdb", endpoint, params, "catalog"],
    queryFn: async ({ signal }): Promise<CatalogPage> => {
      const data = await fetchTmdb<TmdbListResponse>(endpoint, params, signal);
      return {
        items: (data.results ?? []).map((item) => toMediaCardData(item, mediaType)),
        page: data.page ?? Number(params.page),
        totalPages: Math.min(data.total_pages ?? 1, MAX_PAGE),
        totalResults: data.total_results ?? 0,
      };
    },
    staleTime: 5 * 60 * 1000,
    // Mantém a grade anterior (esmaecida) enquanto a próxima página/filtro carrega.
    placeholderData: keepPreviousData,
  });
}

export function useCatalog(filters: CatalogFilters, config: CatalogConfig) {
  const request = toTmdbRequest(filters, config);
  return useMediaPage(
    request.endpoint,
    { ...request.params, page: String(filters.page) },
    config.mediaType,
  );
}
