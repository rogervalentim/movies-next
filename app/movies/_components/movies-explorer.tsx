"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useGenres } from "../../_components/home/use-tmdb";
import {
  DEFAULT_FILTERS,
  type MovieFilters,
  SORT_LABELS,
  hasActiveFilters,
  moviesHref,
  parseMovieFilters,
} from "../_lib/movie-filters";
import { useMoviesCatalog } from "../_lib/use-movies-catalog";
import { EmptyMoviesState } from "./empty-movies-state";
import { MoviesFilterBar } from "./movies-filter-bar";
import { MoviesGrid } from "./movies-grid";
import { MoviesGridSkeleton } from "./movies-grid-skeleton";
import { MoviesHeader } from "./movies-header";
import { MoviesPagination } from "./movies-pagination";

function describeEmpty(filters: MovieFilters, genreName: string | null) {
  const parts = [
    genreName ? `de ${genreName.toLowerCase()}` : null,
    filters.year !== null ? `lançados em ${filters.year}` : null,
    filters.minRating !== null ? `com nota ${filters.minRating} ou mais` : null,
  ].filter(Boolean);
  if (parts.length === 0) {
    return "O catálogo não retornou filmes para esta página. Volte ao início da lista.";
  }
  return `Não encontramos filmes ${parts.join(", ")}. Tente remover um dos filtros.`;
}

/** Orquestra URL ↔ filtros ↔ dados. Todo o estado vive em searchParams. */
export function MoviesExplorer() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filters = useMemo(() => parseMovieFilters(searchParams), [searchParams]);

  const genresQuery = useGenres("movie");
  const catalog = useMoviesCatalog(filters);
  const resultsRef = useRef<HTMLElement>(null);

  const genres = genresQuery.data ?? [];
  const genreName =
    filters.genreId !== null
      ? genres.find((genre) => genre.id === filters.genreId)?.name ?? null
      : null;

  const navigate = useCallback(
    (next: MovieFilters, mode: "push" | "replace" = "push") => {
      router[mode](moviesHref(next), { scroll: false });
    },
    [router],
  );

  /** Qualquer mudança de filtro volta para a página 1. */
  const updateFilters = (patch: Partial<Omit<MovieFilters, "page">>) =>
    navigate({ ...filters, ...patch, page: 1 });

  const clearFilters = () => navigate(DEFAULT_FILTERS);

  // Ao trocar de página, leva o topo da grade para logo abaixo da barra sticky.
  const previousPage = useRef(filters.page);
  useEffect(() => {
    if (previousPage.current === filters.page) return;
    previousPage.current = filters.page;
    const grid = resultsRef.current;
    if (!grid || grid.getBoundingClientRect().top >= 0) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    grid.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }, [filters.page]);

  // Página fora do intervalo (URL editada à mão): corrige para a última existente.
  const totalPages = catalog.data?.totalPages;
  useEffect(() => {
    if (!catalog.isPlaceholderData && totalPages && filters.page > totalPages) {
      navigate({ ...filters, page: totalPages }, "replace");
    }
  }, [catalog.isPlaceholderData, filters, navigate, totalPages]);

  const data = catalog.data;
  const isRefreshing = catalog.isPlaceholderData && catalog.isFetching;
  const listLabel = [SORT_LABELS[filters.sort], genreName].filter(Boolean).join(" · ");

  return (
    <>
      <MoviesHeader
        filters={filters}
        genreName={genreName}
        totalResults={catalog.isPlaceholderData ? null : data?.totalResults ?? null}
        onClear={hasActiveFilters(filters) ? clearFilters : undefined}
      />

      <MoviesFilterBar
        filters={filters}
        genres={genres}
        isGenresLoading={genresQuery.isPending}
        showClear={hasActiveFilters(filters)}
        onGenreChange={(genreId) => updateFilters({ genreId })}
        onSortChange={(sort) => updateFilters({ sort })}
        onYearChange={(year) => updateFilters({ year })}
        onRatingChange={(minRating) => updateFilters({ minRating })}
        onClear={clearFilters}
      />

      <section
        ref={resultsRef}
        aria-label="Resultados"
        className="page-container scroll-mt-[194px] pb-20 pt-8 sm:scroll-mt-[212px] sm:pt-10"
      >
        {catalog.isPending ? (
          <MoviesGridSkeleton />
        ) : catalog.isError && !data ? (
          <div className="flex min-h-[22rem] flex-col items-start justify-center rounded-2xl border border-line bg-ink-900 p-6 sm:p-8">
            <p className="font-semibold text-fg">Não foi possível carregar os filmes.</p>
            <p className="mt-1 text-sm text-fg-muted">
              Verifique sua conexão e tente de novo.
            </p>
            <button
              type="button"
              onClick={() => void catalog.refetch()}
              className="mt-4 inline-flex min-h-11 items-center rounded-full border border-line bg-ink-800 px-5 text-sm font-semibold text-fg transition hover:bg-ink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              Tentar novamente
            </button>
          </div>
        ) : !data || data.items.length === 0 ? (
          <EmptyMoviesState
            description={describeEmpty(filters, genreName)}
            onReset={clearFilters}
          />
        ) : (
          <>
            <MoviesGrid items={data.items} isRefreshing={isRefreshing} label={listLabel} />
            <MoviesPagination filters={filters} totalPages={data.totalPages} />
          </>
        )}
      </section>
    </>
  );
}
