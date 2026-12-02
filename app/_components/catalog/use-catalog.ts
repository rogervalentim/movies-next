"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  type MediaCardData,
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

export function useCatalog(filters: CatalogFilters, config: CatalogConfig) {
  const request = toTmdbRequest(filters, config);

  return useQuery({
    queryKey: ["tmdb", request.endpoint, request.params, "catalog"],
    queryFn: async ({ signal }): Promise<CatalogPage> => {
      const data = await fetchTmdb<TmdbListResponse>(
        request.endpoint,
        request.params,
        signal,
      );
      return {
        items: (data.results ?? []).map((item) => toMediaCardData(item, config.mediaType)),
        page: data.page ?? filters.page,
        totalPages: Math.min(data.total_pages ?? 1, MAX_PAGE),
        totalResults: data.total_results ?? 0,
      };
    },
    staleTime: 5 * 60 * 1000,
    // Mantém a grade anterior (esmaecida) enquanto a próxima página/filtro carrega.
    placeholderData: keepPreviousData,
  });
}
