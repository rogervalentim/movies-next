import type { MediaType } from "../home/media-adapter";

export const CATALOG_SORTS = ["popular", "top_rated", "recent"] as const;
export type CatalogSort = (typeof CATALOG_SORTS)[number];

/**
 * Tudo o que muda entre /movies e /series. Só dados (sem funções),
 * para poder ser passado de um Server Component para o explorer.
 */
export interface CatalogConfig {
  mediaType: MediaType;
  basePath: "/movies" | "/series";
  title: string;
  subtitle: string;
  noun: { singular: string; plural: string };
  /** Concordância: "lançados/lançadas", "Nenhum/Nenhuma". */
  feminine: boolean;
  sortLabels: Record<CatalogSort, string>;
  /** Endpoints usados quando não há gênero/ano/nota (os mesmos das páginas antigas). */
  listEndpoints: Record<CatalogSort, string>;
  /** Mínimo de votos para "melhor avaliados" no discover. */
  topRatedMinVotes: number;
}

export const MOVIES_CATALOG: CatalogConfig = {
  mediaType: "movie",
  basePath: "/movies",
  title: "Explorar filmes",
  subtitle: "Filtre por gênero, ano e nota para encontrar o próximo filme da sua noite.",
  noun: { singular: "filme", plural: "filmes" },
  feminine: false,
  sortLabels: {
    popular: "Populares",
    top_rated: "Melhor avaliados",
    recent: "Lançamentos",
  },
  listEndpoints: {
    popular: "movie/popular",
    top_rated: "movie/top_rated",
    recent: "movie/now_playing",
  },
  topRatedMinVotes: 200,
};

export const SERIES_CATALOG: CatalogConfig = {
  mediaType: "tv",
  basePath: "/series",
  title: "Explorar séries",
  subtitle: "Filtre por gênero, ano e nota para encontrar a sua próxima maratona.",
  noun: { singular: "série", plural: "séries" },
  feminine: true,
  sortLabels: {
    popular: "Populares",
    top_rated: "Melhor avaliadas",
    recent: "No ar",
  },
  listEndpoints: {
    popular: "tv/popular",
    top_rated: "tv/top_rated",
    recent: "tv/on_the_air",
  },
  topRatedMinVotes: 100,
};
