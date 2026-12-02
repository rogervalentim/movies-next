import type { MediaType } from "../home/media-adapter";

/**
 * As 8 listas temáticas. Só dados (sem funções): o mesmo objeto alimenta o
 * Server Component (cabeçalho, metadata) e o client (grade, paginação).
 */
export const COLLECTION_SLUGS = [
  "movies-trending",
  "movies-popular",
  "movies-top-rated",
  "movies-now-playing",
  "series-trending",
  "series-popular",
  "series-top-rated",
  "series-now-playing",
] as const;

export type CollectionSlug = (typeof COLLECTION_SLUGS)[number];
export type CollectionGroup = "movies" | "series";

export interface CollectionConfig {
  slug: CollectionSlug;
  path: `/${CollectionSlug}`;
  group: CollectionGroup;
  mediaType: MediaType;
  /** Endpoint do TMDB, o mesmo usado pela página antiga desta rota. */
  endpoint: string;
  /** Título editorial (h1 e <title>). */
  title: string;
  /** Rótulo curto da pílula de navegação irmã. */
  pillLabel: string;
  description: string;
  /** Texto de SEO (meta description / Open Graph). */
  metaDescription: string;
  /** Listas ordenadas por ranking: a página 1 ganha os selos #1, #2, #3… */
  ranked: boolean;
}

interface GroupInfo {
  label: string;
  /** Catálogo completo com filtros (/movies ou /series). */
  explorePath: "/movies" | "/series";
  noun: { singular: string; plural: string };
}

export const COLLECTION_GROUPS: Record<CollectionGroup, GroupInfo> = {
  movies: {
    label: "Filmes",
    explorePath: "/movies",
    noun: { singular: "filme", plural: "filmes" },
  },
  series: {
    label: "Séries",
    explorePath: "/series",
    noun: { singular: "série", plural: "séries" },
  },
};

export const COLLECTIONS: Record<CollectionSlug, CollectionConfig> = {
  "movies-trending": {
    slug: "movies-trending",
    path: "/movies-trending",
    group: "movies",
    mediaType: "movie",
    endpoint: "trending/movie/day",
    title: "Filmes em Alta",
    pillLabel: "Em alta",
    description: "Os filmes que mais estão sendo vistos e comentados hoje.",
    metaDescription:
      "Veja os filmes em alta hoje no CineVerse: o ranking diário dos títulos mais vistos e comentados.",
    ranked: true,
  },
  "movies-popular": {
    slug: "movies-popular",
    path: "/movies-popular",
    group: "movies",
    mediaType: "movie",
    endpoint: "movie/popular",
    title: "Filmes Populares",
    pillLabel: "Populares",
    description: "Os filmes com mais procura no momento, de estreias a clássicos que voltaram à conversa.",
    metaDescription:
      "Os filmes mais populares do momento no CineVerse, de estreias a clássicos que voltaram à conversa.",
    ranked: false,
  },
  "movies-top-rated": {
    slug: "movies-top-rated",
    path: "/movies-top-rated",
    group: "movies",
    mediaType: "movie",
    endpoint: "movie/top_rated",
    title: "Filmes Mais Bem Avaliados",
    pillLabel: "Mais bem avaliados",
    description: "As maiores notas do público, para quem quer acertar na escolha.",
    metaDescription:
      "Os filmes mais bem avaliados pelo público no CineVerse, em ordem de nota.",
    ranked: true,
  },
  "movies-now-playing": {
    slug: "movies-now-playing",
    path: "/movies-now-playing",
    group: "movies",
    mediaType: "movie",
    endpoint: "movie/now_playing",
    title: "Filmes em Cartaz",
    pillLabel: "Em cartaz",
    description: "O que está passando nos cinemas agora.",
    metaDescription: "Os filmes em cartaz nos cinemas agora, no CineVerse.",
    ranked: false,
  },
  "series-trending": {
    slug: "series-trending",
    path: "/series-trending",
    group: "series",
    mediaType: "tv",
    endpoint: "trending/tv/day",
    title: "Séries em Alta",
    pillLabel: "Em alta",
    description: "As séries que mais estão sendo maratonadas e comentadas hoje.",
    metaDescription:
      "Veja as séries em alta hoje no CineVerse: o ranking diário das mais vistas e comentadas.",
    ranked: true,
  },
  "series-popular": {
    slug: "series-popular",
    path: "/series-popular",
    group: "series",
    mediaType: "tv",
    endpoint: "tv/popular",
    title: "Séries Populares",
    pillLabel: "Populares",
    description: "As séries com mais procura no momento, das novidades às que nunca saem da lista.",
    metaDescription:
      "As séries mais populares do momento no CineVerse, das novidades às que nunca saem da lista.",
    ranked: false,
  },
  "series-top-rated": {
    slug: "series-top-rated",
    path: "/series-top-rated",
    group: "series",
    mediaType: "tv",
    endpoint: "tv/top_rated",
    title: "Séries Mais Bem Avaliadas",
    pillLabel: "Mais bem avaliadas",
    description: "As maiores notas do público, para começar a próxima maratona sem erro.",
    metaDescription:
      "As séries mais bem avaliadas pelo público no CineVerse, em ordem de nota.",
    ranked: true,
  },
  "series-now-playing": {
    slug: "series-now-playing",
    path: "/series-now-playing",
    group: "series",
    mediaType: "tv",
    endpoint: "tv/on_the_air",
    title: "Séries No Ar",
    pillLabel: "No ar",
    description: "Séries com episódios novos indo ao ar nos próximos dias.",
    metaDescription:
      "As séries com episódios novos indo ao ar nesta semana, no CineVerse.",
    ranked: false,
  },
};

/** As 4 listas irmãs de um grupo, na ordem das pílulas. */
export function collectionsOf(group: CollectionGroup): CollectionConfig[] {
  return COLLECTION_SLUGS.map((slug) => COLLECTIONS[slug]).filter(
    (collection) => collection.group === group,
  );
}

/** O TMDB não devolve páginas acima de 500. */
export const COLLECTION_MAX_PAGE = 500;

/** `?page=` tolerante: qualquer valor inválido vira 1. */
export function parseCollectionPage(value: string | string[] | null | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || !/^\d+$/.test(raw)) return 1;
  const page = Number(raw);
  return Number.isSafeInteger(page) && page > 0 ? Math.min(page, COLLECTION_MAX_PAGE) : 1;
}

export function collectionHref(collection: CollectionConfig, page: number) {
  return page > 1 ? `${collection.path}?page=${page}` : collection.path;
}
