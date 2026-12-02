"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiKey } from "../../utils/api-key";
import {
  type MediaCardData,
  type MediaType,
  type TmdbGenresResponse,
  type TmdbListResponse,
  type TmdbVideosResponse,
  pickTrailer,
  toMediaCardData,
} from "./media-adapter";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const STALE_TIME = 5 * 60 * 1000;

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

export async function fetchTmdb<T>(
  endpoint: string,
  params: Record<string, string> | undefined,
  signal: AbortSignal,
): Promise<T> {
  const response = await fetch(buildTmdbUrl(endpoint, params), { signal });
  if (!response.ok) {
    throw new Error(`TMDB respondeu ${response.status} para ${endpoint}`);
  }
  return response.json() as Promise<T>;
}

interface UseMediaListOptions {
  params?: Record<string, string>;
  limit?: number;
  enabled?: boolean;
  /** Mantém os itens anteriores visíveis enquanto a nova busca carrega. */
  keepPrevious?: boolean;
}

export function useMediaList(
  endpoint: string,
  mediaType: MediaType,
  { params, limit = 20, enabled = true, keepPrevious = false }: UseMediaListOptions = {},
) {
  return useQuery({
    queryKey: ["tmdb", endpoint, params ?? null, mediaType, limit],
    queryFn: async ({ signal }): Promise<MediaCardData[]> => {
      const data = await fetchTmdb<TmdbListResponse>(endpoint, params, signal);
      return (data.results ?? [])
        .map((item) => toMediaCardData(item, mediaType))
        .slice(0, limit);
    },
    enabled,
    staleTime: STALE_TIME,
    placeholderData: keepPrevious ? keepPreviousData : undefined,
  });
}

export function useGenres(mediaType: MediaType) {
  return useQuery({
    queryKey: ["tmdb", `genre/${mediaType}/list`],
    queryFn: async ({ signal }) => {
      const data = await fetchTmdb<TmdbGenresResponse>(
        `genre/${mediaType}/list`,
        undefined,
        signal,
      );
      return data.genres ?? [];
    },
    staleTime: 24 * 60 * 60 * 1000,
  });
}

export function useTrailer(mediaType: MediaType, id: number | undefined) {
  return useQuery({
    queryKey: ["tmdb", `${mediaType}/${id}/videos`],
    queryFn: async ({ signal }) => {
      const data = await fetchTmdb<TmdbVideosResponse>(
        `${mediaType}/${id}/videos`,
        undefined,
        signal,
      );
      return pickTrailer(data.results ?? []);
    },
    enabled: typeof id === "number",
    staleTime: STALE_TIME,
  });
}
