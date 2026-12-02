"use client";

import { useQuery } from "@tanstack/react-query";
import {
  type MediaCardData,
  type MediaType,
  type TmdbListResponse,
  type TmdbVideo,
  type TmdbVideosResponse,
  pickTrailer,
  toMediaCardData,
} from "../home/media-adapter";
import { fetchTmdb } from "../home/use-tmdb";
import type {
  TmdbCombinedCredits,
  TmdbCreditsResponse,
  TmdbMediaDetails,
  TmdbPersonCredit,
  TmdbPersonDetails,
} from "./details-types";

const STALE_TIME = 5 * 60 * 1000;

/** `movie` → `movie`, `tv` → `tv`: os mesmos prefixos de endpoint usados no restante do app. */
const endpointFor = (mediaType: MediaType, id: number, suffix = "") =>
  `${mediaType}/${id}${suffix}`;

export function useMediaDetails<T extends TmdbMediaDetails>(
  mediaType: MediaType,
  id: number,
  initialData?: T | null,
) {
  return useDetailsQuery<T>(endpointFor(mediaType, id), initialData);
}

function useDetailsQuery<T>(endpoint: string, initialData?: T | null) {
  return useQuery({
    queryKey: ["tmdb", endpoint],
    queryFn: ({ signal }) => fetchTmdb<T>(endpoint, undefined, signal),
    initialData: initialData ?? undefined,
    staleTime: STALE_TIME,
    retry: 1,
  });
}

export function useMediaCast(mediaType: MediaType, id: number) {
  const endpoint = endpointFor(mediaType, id, "/credits");
  return useQuery({
    queryKey: ["tmdb", endpoint],
    queryFn: async ({ signal }) => {
      const data = await fetchTmdb<TmdbCreditsResponse>(endpoint, undefined, signal);
      return [...(data.cast ?? [])].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
    },
    staleTime: STALE_TIME,
  });
}

/** Vídeos do YouTube com o trailer principal primeiro. Aceita vídeos em pt e en (muitos títulos não têm trailer dublado). */
export function useMediaVideos(mediaType: MediaType, id: number) {
  const endpoint = endpointFor(mediaType, id, "/videos");
  return useQuery({
    queryKey: ["tmdb", endpoint, "pt,en"],
    queryFn: async ({ signal }) => {
      const data = await fetchTmdb<TmdbVideosResponse>(
        endpoint,
        { include_video_language: "pt,en,null" },
        signal,
      );
      const youtube = (data.results ?? []).filter((video) => video.site === "YouTube");
      const trailer = pickTrailer(youtube);
      const rest = youtube.filter((video) => video.key !== trailer?.key);
      return { trailer, videos: trailer ? [trailer, ...rest] : rest } as {
        trailer: TmdbVideo | null;
        videos: TmdbVideo[];
      };
    },
    staleTime: STALE_TIME,
  });
}

/** Recomendações; quando o TMDB não tem nenhuma, cai para "similares". */
export function useRelatedMedia(mediaType: MediaType, id: number) {
  return useQuery({
    queryKey: ["tmdb", endpointFor(mediaType, id, "/related")],
    queryFn: async ({ signal }) => {
      const toCards = (data: TmdbListResponse) =>
        (data.results ?? []).map((item) => toMediaCardData(item, mediaType));

      const recommended = toCards(
        await fetchTmdb<TmdbListResponse>(
          endpointFor(mediaType, id, "/recommendations"),
          undefined,
          signal,
        ),
      );
      if (recommended.length > 0) {
        return { source: "recommendations" as const, items: recommended.slice(0, 20) };
      }
      const similar = toCards(
        await fetchTmdb<TmdbListResponse>(endpointFor(mediaType, id, "/similar"), undefined, signal),
      );
      return { source: "similar" as const, items: similar.slice(0, 20) };
    },
    staleTime: STALE_TIME,
  });
}

export function usePersonDetails(id: number, initialData?: TmdbPersonDetails | null) {
  return useDetailsQuery<TmdbPersonDetails>(`person/${id}`, initialData);
}

export interface PersonCredit {
  key: string;
  card: MediaCardData;
  mediaType: MediaType;
  role: string | null;
  date: string | null;
  year: string | null;
  popularity: number;
  voteCount: number;
  episodeCount: number | null;
}

function isMediaType(value: string): value is MediaType {
  return value === "movie" || value === "tv";
}

/** Créditos combinados normalizados: um item por título, com os papéis do mesmo título agrupados. */
export function usePersonCredits(id: number) {
  const endpoint = `person/${id}/combined_credits`;
  return useQuery({
    queryKey: ["tmdb", endpoint],
    queryFn: async ({ signal }) => {
      const data = await fetchTmdb<TmdbCombinedCredits>(endpoint, undefined, signal);
      return {
        cast: normalizeCredits(data.cast ?? [], "character"),
        crew: normalizeCredits(data.crew ?? [], "job"),
      };
    },
    staleTime: STALE_TIME,
  });
}

function normalizeCredits(credits: TmdbPersonCredit[], roleField: "character" | "job") {
  const byTitle = new Map<string, PersonCredit>();

  for (const credit of credits) {
    if (!isMediaType(credit.media_type)) continue;
    const mediaType = credit.media_type;
    const key = `${mediaType}-${credit.id}`;
    const role = credit[roleField]?.trim() || null;
    const existing = byTitle.get(key);

    if (existing) {
      if (role && !existing.role?.split(" / ").includes(role)) {
        existing.role = existing.role ? `${existing.role} / ${role}` : role;
      }
      continue;
    }

    const date = credit.release_date || credit.first_air_date || null;
    const card = toMediaCardData(credit, mediaType);
    byTitle.set(key, {
      key,
      card,
      mediaType,
      role,
      date,
      year: card.year || null,
      popularity: credit.popularity ?? 0,
      voteCount: credit.vote_count ?? 0,
      episodeCount: credit.episode_count ?? null,
    });
  }

  return Array.from(byTitle.values());
}

interface TmdbPersonImages {
  profiles?: { file_path: string; vote_average?: number }[];
}

export function usePersonImages(id: number) {
  const endpoint = `person/${id}/images`;
  return useQuery({
    queryKey: ["tmdb", endpoint],
    queryFn: async ({ signal }) => {
      const data = await fetchTmdb<TmdbPersonImages>(endpoint, undefined, signal);
      return [...(data.profiles ?? [])]
        .sort((a, b) => (b.vote_average ?? 0) - (a.vote_average ?? 0))
        .map((image) => image.file_path);
    },
    staleTime: STALE_TIME,
  });
}
