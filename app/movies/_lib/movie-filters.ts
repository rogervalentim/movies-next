/**
 * Estado dos filtros de /movies. A URL é a fonte da verdade:
 * /movies?genre=28&sort=top_rated&year=2024&rating=7&page=2
 */

export const MOVIE_SORTS = ["popular", "top_rated", "recent"] as const;
export type MovieSort = (typeof MOVIE_SORTS)[number];

export const SORT_LABELS: Record<MovieSort, string> = {
  popular: "Populares",
  top_rated: "Melhor avaliados",
  recent: "Lançamentos",
};

export const RATING_OPTIONS = [6, 7, 8] as const;
export type MinRating = (typeof RATING_OPTIONS)[number];

export const FIRST_YEAR = 1950;

/** O TMDB não devolve páginas acima de 500. */
export const MAX_PAGE = 500;

export interface MovieFilters {
  genreId: number | null;
  sort: MovieSort;
  year: number | null;
  minRating: MinRating | null;
  page: number;
}

export const DEFAULT_FILTERS: MovieFilters = {
  genreId: null,
  sort: "popular",
  year: null,
  minRating: null,
  page: 1,
};

/** Formato mínimo aceito: URLSearchParams e ReadonlyURLSearchParams. */
interface SearchParamsLike {
  get(name: string): string | null;
}

function parsePositiveInt(value: string | null): number | null {
  if (!value || !/^\d+$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

function isMovieSort(value: string | null): value is MovieSort {
  return MOVIE_SORTS.some((sort) => sort === value);
}

function isMinRating(value: number | null): value is MinRating {
  return RATING_OPTIONS.some((rating) => rating === value);
}

export function currentYear() {
  return new Date().getFullYear();
}

/** Lê a URL tolerando valores inválidos (caem no padrão em vez de quebrar a página). */
export function parseMovieFilters(params: SearchParamsLike): MovieFilters {
  const sort = params.get("sort");
  const year = parsePositiveInt(params.get("year"));
  const rating = parsePositiveInt(params.get("rating"));
  const page = parsePositiveInt(params.get("page")) ?? 1;

  return {
    genreId: parsePositiveInt(params.get("genre")),
    sort: isMovieSort(sort) ? sort : DEFAULT_FILTERS.sort,
    year: year && year >= FIRST_YEAR && year <= currentYear() + 1 ? year : null,
    minRating: isMinRating(rating) ? rating : null,
    page: Math.min(page, MAX_PAGE),
  };
}

/** Gera a query string só com o que difere do padrão, para URLs curtas e compartilháveis. */
export function serializeMovieFilters(filters: MovieFilters): string {
  const params = new URLSearchParams();
  if (filters.genreId !== null) params.set("genre", String(filters.genreId));
  if (filters.sort !== DEFAULT_FILTERS.sort) params.set("sort", filters.sort);
  if (filters.year !== null) params.set("year", String(filters.year));
  if (filters.minRating !== null) params.set("rating", String(filters.minRating));
  if (filters.page > 1) params.set("page", String(filters.page));
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function moviesHref(filters: MovieFilters) {
  return `/movies${serializeMovieFilters(filters)}`;
}

export function hasActiveFilters(filters: MovieFilters) {
  return (
    filters.genreId !== null ||
    filters.year !== null ||
    filters.minRating !== null ||
    filters.sort !== DEFAULT_FILTERS.sort
  );
}

export interface TmdbRequest {
  endpoint: string;
  params: Record<string, string>;
}

const LIST_ENDPOINTS: Record<MovieSort, string> = {
  popular: "movie/popular",
  top_rated: "movie/top_rated",
  recent: "movie/now_playing",
};

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Sem gênero/ano/nota, usa os mesmos endpoints da /movies anterior
 * (popular, top_rated e now_playing). Com filtros, cai no discover/movie.
 */
export function toTmdbRequest(filters: MovieFilters): TmdbRequest {
  const page = String(filters.page);
  const usesDiscover =
    filters.genreId !== null || filters.year !== null || filters.minRating !== null;

  if (!usesDiscover) {
    return { endpoint: LIST_ENDPOINTS[filters.sort], params: { page } };
  }

  const params: Record<string, string> = { page, include_adult: "false" };
  // Mínimo de votos evita que títulos com 1 voto 10 dominem as listas por nota.
  let minVotes = 0;

  switch (filters.sort) {
    case "popular":
      params.sort_by = "popularity.desc";
      break;
    case "top_rated":
      params.sort_by = "vote_average.desc";
      minVotes = filters.year !== null ? 50 : 200;
      break;
    case "recent":
      params.sort_by = "primary_release_date.desc";
      params["primary_release_date.lte"] = todayIso();
      minVotes = 5;
      break;
  }

  if (filters.genreId !== null) params.with_genres = String(filters.genreId);
  if (filters.year !== null) params.primary_release_year = String(filters.year);
  if (filters.minRating !== null) {
    params["vote_average.gte"] = String(filters.minRating);
    minVotes = Math.max(minVotes, 50);
  }
  if (minVotes > 0) params["vote_count.gte"] = String(minVotes);

  return { endpoint: "discover/movie", params };
}
