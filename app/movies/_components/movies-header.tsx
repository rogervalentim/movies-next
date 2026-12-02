import { RotateCcw } from "lucide-react";
import { type MovieFilters, SORT_LABELS } from "../_lib/movie-filters";

interface MoviesHeaderProps {
  filters: MovieFilters;
  genreName: string | null;
  totalResults: number | null;
  /** No mobile, "Limpar filtros" mora aqui para não apertar a barra sticky. */
  onClear?: () => void;
}

const numberFormat = new Intl.NumberFormat("pt-BR");

/** Cabeçalho editorial compacto: título, subtítulo e o recorte que está sendo exibido. */
export function MoviesHeader({
  filters,
  genreName,
  totalResults,
  onClear,
}: MoviesHeaderProps) {
  const facets = [
    genreName,
    filters.year !== null ? String(filters.year) : null,
    filters.minRating !== null ? `Nota ${filters.minRating}+` : null,
  ].filter((facet): facet is string => facet !== null);

  return (
    <header className="page-container pb-6 pt-24 sm:pb-8 sm:pt-28 lg:pt-32">
      <h1 className="font-display text-[2rem] font-bold leading-[1.05] tracking-[-0.03em] text-fg sm:text-[2.75rem] lg:text-[3.25rem]">
        Explorar filmes
      </h1>
      <p className="mt-2 max-w-[56ch] text-[0.9375rem] text-fg-muted sm:text-base">
        Filtre por gênero, ano e nota para encontrar o próximo filme da sua noite.
      </p>

      <div
        className="mt-5 flex min-h-7 flex-wrap items-center gap-x-3 gap-y-2 text-[0.8125rem] font-medium"
        aria-live="polite"
      >
        <span className="inline-flex items-center gap-2 text-fg">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />
          {SORT_LABELS[filters.sort]}
        </span>
        {facets.map((facet) => (
          <span
            key={facet}
            className="inline-flex h-7 items-center rounded-full border border-line bg-ink-900 px-2.5 text-fg-muted"
          >
            {facet}
          </span>
        ))}
        {totalResults !== null && (
          <span className="tabular-nums text-fg-subtle">
            {totalResults === 1
              ? "1 filme"
              : `${numberFormat.format(totalResults)} filmes`}
            {filters.page > 1 && ` · página ${filters.page}`}
          </span>
        )}
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="-my-2 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 font-semibold text-fg-muted transition hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:hidden"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Limpar filtros
          </button>
        )}
      </div>
    </header>
  );
}
