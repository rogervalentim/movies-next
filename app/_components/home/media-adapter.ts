import { extractYear } from "../../utils/format-date";

export type MediaType = "movie" | "tv";

/** Formato cru de um item de lista do TMDB (filme ou série). */
export interface TmdbListItem {
  id: number;
  title?: string;
  name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
  release_date?: string;
  first_air_date?: string;
  genre_ids?: number[];
}

export interface TmdbListResponse {
  page?: number;
  results?: TmdbListItem[];
  total_pages?: number;
  total_results?: number;
}

export interface TmdbGenre {
  id: number;
  name: string;
}

export interface TmdbGenresResponse {
  genres?: TmdbGenre[];
}

export interface TmdbVideo {
  key: string;
  name: string;
  type: string;
  site: string;
}

export interface TmdbVideosResponse {
  results?: TmdbVideo[];
}

/** Formato normalizado consumido pelos componentes visuais da Home. */
export interface MediaCardData {
  id: number;
  title: string;
  overview: string;
  year: string;
  rating: number | null;
  posterPath: string | null;
  backdropPath: string | null;
  genreIds: number[];
  href: string;
  mediaType: MediaType;
  mediaLabel: "Filme" | "Série";
}

export function toMediaCardData(
  item: TmdbListItem,
  mediaType: MediaType,
): MediaCardData {
  const rating =
    typeof item.vote_average === "number" &&
    Number.isFinite(item.vote_average) &&
    item.vote_average > 0
      ? item.vote_average
      : null;

  return {
    id: item.id,
    title: item.title || item.name || "Título não informado",
    overview: item.overview?.trim() ?? "",
    year: extractYear(item.release_date || item.first_air_date),
    rating,
    posterPath: item.poster_path || null,
    // Sem backdrop, o pôster serve de fallback para o Hero.
    backdropPath: item.backdrop_path || item.poster_path || null,
    genreIds: item.genre_ids ?? [],
    href: mediaType === "tv" ? `/serie/${item.id}` : `/movie/${item.id}`,
    mediaType,
    mediaLabel: mediaType === "tv" ? "Série" : "Filme",
  };
}

export type TmdbImageSize = "w300" | "w500" | "w780" | "w1280" | "original";

export function tmdbImage(path: string, size: TmdbImageSize) {
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

export function pickTrailer(videos: TmdbVideo[]): TmdbVideo | null {
  return (
    videos.find((video) => video.site === "YouTube" && video.type === "Trailer") ??
    videos.find((video) => video.site === "YouTube") ??
    null
  );
}

export function formatRating(rating: number) {
  return rating.toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}
