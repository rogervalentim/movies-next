import { departmentLabel } from "@/app/_components/details/details-format";
import {
  type MediaCardData,
  type TmdbListItem,
  toMediaCardData,
} from "@/app/_components/home/media-adapter";
import type { SearchType } from "./search-params";

/** Item cru de search/multi, search/movie, search/tv ou search/person. */
export interface TmdbSearchItem extends TmdbListItem {
  media_type?: string;
  profile_path?: string | null;
  known_for_department?: string | null;
  known_for?: TmdbSearchItem[];
}

export interface TmdbSearchResponse {
  page?: number;
  results?: TmdbSearchItem[];
  total_pages?: number;
  total_results?: number;
}

export interface PersonCardData {
  id: number;
  name: string;
  profilePath: string | null;
  department: string | null;
  /** Até 3 títulos pelos quais a pessoa é conhecida. */
  knownFor: string[];
  href: string;
}

export type SearchResultItem =
  | { kind: "media"; key: string; media: MediaCardData }
  | { kind: "person"; key: string; person: PersonCardData };

export function toPersonCardData(item: TmdbSearchItem): PersonCardData {
  const knownFor = (item.known_for ?? [])
    .map((work) => work.title || work.name)
    .filter((title): title is string => Boolean(title))
    .slice(0, 3);

  return {
    id: item.id,
    name: item.name || "Nome não informado",
    profilePath: item.profile_path || null,
    department: departmentLabel(item.known_for_department),
    knownFor,
    href: `/person/${item.id}`,
  };
}

/**
 * Normaliza um resultado conforme a aba. Em search/multi o tipo vem em `media_type`;
 * nas buscas específicas, o tipo é o da própria aba. Tipos desconhecidos são descartados.
 */
export function toSearchResult(item: TmdbSearchItem, type: SearchType): SearchResultItem | null {
  const mediaType = type === "all" ? item.media_type : type;
  if (mediaType === "person") {
    return { kind: "person", key: `person-${item.id}`, person: toPersonCardData(item) };
  }
  if (mediaType === "movie" || mediaType === "tv") {
    return {
      kind: "media",
      key: `${mediaType}-${item.id}`,
      media: toMediaCardData(item, mediaType),
    };
  }
  return null;
}

/** Iniciais para o retrato sem foto: "Fernanda Torres" → "FT". */
export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase("pt-BR"))
    .join("");
}
