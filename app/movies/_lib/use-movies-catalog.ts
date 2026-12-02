"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  type MediaCardData,
  type TmdbListResponse,
  toMediaCardData,
} from "../../_components/home/media-adapter";
import { fetchTmdb } from "../../_components/home/use-tmdb";
import { MAX_PAGE, type MovieFilters, toTmdbRequest } from "./movie-filters";

export interface MoviesCatalogPage {
  items: MediaCardData[];
  page: number;
  totalPages: number;
  totalResults: number;
}

export function useMoviesCatalog(filters: MovieFilters) {
  const request = toTmdbRequest(filters);

  return useQuery({
    queryKey: ["tmdb", request.endpoint, request.params, "movie-catalog"],
    queryFn: async ({ signal }): Promise<MoviesCatalogPage> => {
      const data = await fetchTmdb<TmdbListResponse>(
        request.endpoint,
        request.params,
        signal,
      );
      return {
        items: (data.results ?? []).map((item) => toMediaCardData(item, "movie")),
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
