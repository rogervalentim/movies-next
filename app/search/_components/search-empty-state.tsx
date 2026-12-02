import Link from "next/link";
import { SearchX } from "lucide-react";
import { QuickSearches } from "./search-suggestions";
import {
  SEARCH_TYPES,
  SEARCH_TYPE_LABELS,
  type SearchState,
  type SearchType,
  searchHref,
} from "./search-params";

interface SearchEmptyStateProps {
  state: SearchState;
  counts: Record<SearchType, number | null>;
}

const numberFormat = new Intl.NumberFormat("pt-BR");

/**
 * "Nenhum resultado para…". Se outra aba tem resultados, oferece o atalho para ela;
 * senão, dicas de grafia e buscas rápidas clicáveis.
 */
export function SearchEmptyState({ state, counts }: SearchEmptyStateProps) {
  const alternatives = SEARCH_TYPES.filter(
    (type) => type !== state.type && type !== "all" && (counts[type] ?? 0) > 0,
  );
  const scope = state.type === "all" ? "" : ` em ${SEARCH_TYPE_LABELS[state.type]}`;

  return (
    <div className="space-y-10">
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-ink-900/50 px-6 py-12 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-ink-800 ring-1 ring-line">
          <SearchX className="size-6 text-fg-muted" aria-hidden="true" />
        </span>
        <h2 className="mt-5 max-w-[32ch] font-display text-xl font-semibold tracking-[-0.015em] text-fg sm:text-2xl">
          Nenhum resultado encontrado para “{state.query}”{scope}
        </h2>
        <p className="mt-2 max-w-[46ch] text-sm text-fg-muted sm:text-[0.9375rem]">
          {alternatives.length > 0
            ? "Mas encontramos resultados em outra categoria:"
            : "Confira a grafia, tente o título original ou use menos palavras."}
        </p>
        {alternatives.length > 0 && (
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {alternatives.map((type) => (
              <Link
                key={type}
                href={searchHref({ ...state, type, page: 1 })}
                scroll={false}
                className="inline-flex min-h-11 items-center rounded-full bg-fg px-5 text-sm font-semibold text-ink-950 transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950"
              >
                Ver {numberFormat.format(counts[type] ?? 0)} em {SEARCH_TYPE_LABELS[type]}
              </Link>
            ))}
          </div>
        )}
      </div>
      <QuickSearches title="Que tal tentar" />
    </div>
  );
}
