"use client";

import { ChevronDown, RotateCcw } from "lucide-react";
import type { ChangeEvent } from "react";
import { cn } from "../../_lib/utils";
import { GenrePills } from "../home/genre-pills";
import type { TmdbGenre } from "../home/media-adapter";
import { CATALOG_SORTS, type CatalogConfig, type CatalogSort } from "./catalog-config";
import {
  type CatalogFilters,
  FIRST_YEAR,
  type MinRating,
  RATING_OPTIONS,
  currentYear,
} from "./catalog-filters";

interface CatalogFilterBarProps {
  sortLabels: CatalogConfig["sortLabels"];
  /** Prefixo dos ids dos selects (únicos por página). */
  idPrefix: string;
  filters: CatalogFilters;
  genres: TmdbGenre[];
  isGenresLoading: boolean;
  showClear: boolean;
  onGenreChange: (genreId: number | null) => void;
  onSortChange: (sort: CatalogSort) => void;
  onYearChange: (year: number | null) => void;
  onRatingChange: (rating: MinRating | null) => void;
  onClear: () => void;
}

const selectClass =
  "h-11 cursor-pointer appearance-none rounded-full border bg-ink-900 pl-3.5 pr-8 text-sm font-semibold transition hover:border-white/20 hover:bg-ink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 sm:pl-4 sm:pr-9";

const activeClass = (active: boolean) =>
  active ? "border-fg/60 text-fg" : "border-line text-fg-muted";

function SelectChevron() {
  return (
    <ChevronDown
      aria-hidden="true"
      className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-fg-muted"
    />
  );
}

function yearOptions() {
  const last = currentYear();
  return Array.from({ length: last - FIRST_YEAR + 1 }, (_, index) => last - index);
}

function parseSelect(event: ChangeEvent<HTMLSelectElement>) {
  return event.target.value === "" ? null : Number(event.target.value);
}

function isMinRating(value: number | null): value is MinRating {
  return RATING_OPTIONS.some((rating) => rating === value);
}

/** Barra sticky logo abaixo da Navbar: gêneros (linha 1) e ordenação/ano/nota (linha 2). */
export function CatalogFilterBar({
  sortLabels,
  idPrefix,
  filters,
  genres,
  isGenresLoading,
  showClear,
  onGenreChange,
  onSortChange,
  onYearChange,
  onRatingChange,
  onClear,
}: CatalogFilterBarProps) {
  return (
    <div className="sticky top-16 z-40 border-y border-line bg-ink-950/75 py-3 backdrop-blur-md backdrop-saturate-150 sm:top-[72px]">
      <GenrePills
        genres={genres}
        activeGenreId={filters.genreId}
        onSelect={(genre) => onGenreChange(genre?.id ?? null)}
        isLoading={isGenresLoading}
        allLabel="Todos"
        className="rail-inset snap-x"
      />

      <div className="page-container mt-2">
        {/* Mobile: quebra de linha só em telas bem estreitas (o "Limpar" fica no cabeçalho); desktop: linha única. */}
        <div className="scrollbar-none -mx-1 flex flex-wrap items-center gap-2 px-1 py-1 sm:flex-nowrap sm:overflow-x-auto">
          {/* Mobile: ordenação como select, para caber ano, nota e limpar ao lado. */}
          <div className="relative min-w-[9.5rem] flex-1 sm:hidden">
            <label htmlFor={`${idPrefix}-sort`} className="sr-only">
              Ordenar por
            </label>
            <select
              id={`${idPrefix}-sort`}
              value={filters.sort}
              onChange={(event) => {
                const value = event.target.value;
                const sort = CATALOG_SORTS.find((option) => option === value);
                if (sort) onSortChange(sort);
              }}
              className={cn(selectClass, "w-full border-line text-fg")}
            >
              {CATALOG_SORTS.map((sort) => (
                <option key={sort} value={sort}>
                  {sortLabels[sort]}
                </option>
              ))}
            </select>
            <SelectChevron />
          </div>

          <div
            role="group"
            aria-label="Ordenar por"
            className="hidden shrink-0 rounded-full border border-line bg-ink-900 p-1 sm:flex"
          >
            {CATALOG_SORTS.map((sort) => {
              const isActive = filters.sort === sort;
              return (
                <button
                  key={sort}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onSortChange(sort)}
                  className={cn(
                    "min-h-9 whitespace-nowrap rounded-full px-3.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                    isActive
                      ? "bg-ink-700 text-fg shadow-e1"
                      : "text-fg-muted hover:text-fg",
                  )}
                >
                  {sortLabels[sort]}
                </button>
              );
            })}
          </div>

          <span aria-hidden="true" className="mx-1 hidden h-6 w-px shrink-0 bg-line sm:block" />

          <div className="relative shrink-0">
            <label htmlFor={`${idPrefix}-year`} className="sr-only">
              Ano de lançamento
            </label>
            <select
              id={`${idPrefix}-year`}
              value={filters.year ?? ""}
              onChange={(event) => onYearChange(parseSelect(event))}
              className={cn(selectClass, activeClass(filters.year !== null))}
            >
              <option value="">Ano</option>
              {yearOptions().map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
            <SelectChevron />
          </div>

          <div className="relative shrink-0">
            <label htmlFor={`${idPrefix}-rating`} className="sr-only">
              Nota mínima
            </label>
            <select
              id={`${idPrefix}-rating`}
              value={filters.minRating ?? ""}
              onChange={(event) => {
                const value = parseSelect(event);
                onRatingChange(isMinRating(value) ? value : null);
              }}
              className={cn(selectClass, activeClass(filters.minRating !== null))}
            >
              <option value="">Nota</option>
              {RATING_OPTIONS.map((rating) => (
                <option key={rating} value={rating}>
                  ★ {rating}+
                </option>
              ))}
            </select>
            <SelectChevron />
          </div>

          {showClear && (
            <button
              type="button"
              onClick={onClear}
              className="ml-auto hidden min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-sm font-semibold text-fg-muted transition hover:bg-white/10 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:inline-flex"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Limpar filtros
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
