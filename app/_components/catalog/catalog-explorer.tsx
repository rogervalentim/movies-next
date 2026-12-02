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
import { CatalogErrorState } from "./catalog-error-state";
import { CatalogFilterBar } from "./catalog-filter-bar";
import { CatalogGrid } from "./catalog-grid";
import { CatalogGridSkeleton } from "./catalog-grid-skeleton";
import { CatalogHeader } from "./catalog-header";
import { CatalogPagination } from "./catalog-pagination";
import { EmptyCatalogState } from "./empty-catalog-state";
import { useCatalog } from "./use-catalog";
import { usePageScroll } from "./use-page-scroll";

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

  usePageScroll(filters.page, resultsRef);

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
          <CatalogErrorState
            title={`Não foi possível carregar ${config.feminine ? "as" : "os"} ${config.noun.plural}.`}
            onRetry={() => void catalog.refetch()}
          />
        ) : !data || data.items.length === 0 ? (
          <EmptyCatalogState
            title={`${config.feminine ? "Nenhuma" : "Nenhum"} ${config.noun.singular} ${config.feminine ? "encontrada" : "encontrado"}`}
            description={describeEmpty(filters, genreName, config)}
            onReset={clearFilters}
          />
        ) : (
          <>
            <CatalogGrid items={data.items} isRefreshing={isRefreshing} label={listLabel} />
            <CatalogPagination
              currentPage={filters.page}
              totalPages={data.totalPages}
              hrefForPage={(page) => catalogHref(config.basePath, { ...filters, page })}
            />
          </>
        )}
      </section>
    </>
  );
}
