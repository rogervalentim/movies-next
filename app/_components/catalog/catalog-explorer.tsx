"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useGenres } from "../home/use-tmdb";
import type { CatalogConfig } from "./catalog-config";
import {
  type CatalogFilters,
  DEFAULT_FILTERS,
  catalogHref,
  hasActiveFilters,
  parseCatalogFilters,
} from "./catalog-filters";
import { CatalogFilterBar } from "./catalog-filter-bar";
import { CatalogGrid } from "./catalog-grid";
import { CatalogGridSkeleton } from "./catalog-grid-skeleton";
import { CatalogHeader } from "./catalog-header";
import { CatalogPagination } from "./catalog-pagination";
import { EmptyCatalogState } from "./empty-catalog-state";
import { useCatalog } from "./use-catalog";

function describeEmpty(
  filters: CatalogFilters,
  genreName: string | null,
  config: CatalogConfig,
) {
  const { plural } = config.noun;
  const parts = [
    genreName ? `de ${genreName.toLowerCase()}` : null,
    filters.year !== null
      ? `${config.feminine ? "lançadas" : "lançados"} em ${filters.year}`
      : null,
    filters.minRating !== null ? `com nota ${filters.minRating} ou mais` : null,
  ].filter(Boolean);
  if (parts.length === 0) {
    return `O catálogo não retornou ${plural} para esta página. Volte ao início da lista.`;
  }
  return `Não encontramos ${plural} ${parts.join(", ")}. Tente remover um dos filtros.`;
}

interface CatalogExplorerProps {
  config: CatalogConfig;
}

/** Orquestra URL ↔ filtros ↔ dados. Todo o estado vive em searchParams. */
export function CatalogExplorer({ config }: CatalogExplorerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filters = useMemo(() => parseCatalogFilters(searchParams), [searchParams]);

  const genresQuery = useGenres(config.mediaType);
  const catalog = useCatalog(filters, config);
  const resultsRef = useRef<HTMLElement>(null);

  const genres = genresQuery.data ?? [];
  const genreName =
    filters.genreId !== null
      ? genres.find((genre) => genre.id === filters.genreId)?.name ?? null
      : null;

  const navigate = useCallback(
    (next: CatalogFilters, mode: "push" | "replace" = "push") => {
      router[mode](catalogHref(config.basePath, next), { scroll: false });
    },
    [config.basePath, router],
  );

  /** Qualquer mudança de filtro volta para a página 1. */
  const updateFilters = (patch: Partial<Omit<CatalogFilters, "page">>) =>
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
  const listLabel = [config.sortLabels[filters.sort], genreName].filter(Boolean).join(" · ");

  return (
    <>
      <CatalogHeader
        config={config}
        filters={filters}
        genreName={genreName}
        totalResults={catalog.isPlaceholderData ? null : data?.totalResults ?? null}
        onClear={hasActiveFilters(filters) ? clearFilters : undefined}
      />

      <CatalogFilterBar
        sortLabels={config.sortLabels}
        idPrefix={config.mediaType}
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
          <CatalogGridSkeleton />
        ) : catalog.isError && !data ? (
          <div className="flex min-h-[22rem] flex-col items-start justify-center rounded-2xl border border-line bg-ink-900 p-6 sm:p-8">
            <p className="font-semibold text-fg">
              Não foi possível carregar {config.feminine ? "as" : "os"} {config.noun.plural}.
            </p>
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
          <EmptyCatalogState
            title={`${config.feminine ? "Nenhuma" : "Nenhum"} ${config.noun.singular} ${config.feminine ? "encontrada" : "encontrado"}`}
            description={describeEmpty(filters, genreName, config)}
            onReset={clearFilters}
          />
        ) : (
          <>
            <CatalogGrid items={data.items} isRefreshing={isRefreshing} label={listLabel} />
            <CatalogPagination basePath={config.basePath} filters={filters} totalPages={data.totalPages} />
          </>
        )}
      </section>
    </>
  );
}
