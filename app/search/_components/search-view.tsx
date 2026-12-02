"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CatalogErrorState } from "@/app/_components/catalog/catalog-error-state";
import { CatalogGridSkeleton } from "@/app/_components/catalog/catalog-grid-skeleton";
import { CatalogPagination } from "@/app/_components/catalog/catalog-pagination";
import { usePageScroll } from "@/app/_components/catalog/use-page-scroll";
import { SearchBar } from "./search-bar";
import { SearchEmptyState } from "./search-empty-state";
import { SearchHero } from "./search-hero";
import {
  SEARCH_TYPE_LABELS,
  type SearchState,
  normalizeQuery,
  parseSearchState,
  searchHref,
} from "./search-params";
import { SearchResultsGrid } from "./search-results-grid";
import { SearchIdleState } from "./search-suggestions";
import { SearchTabs } from "./search-tabs";
import { useSearchCounts, useSearchResults } from "./use-search";

/** Tempo sem digitar até a URL (e a busca) acompanhar o campo. */
const DEBOUNCE_MS = 350;

const numberFormat = new Intl.NumberFormat("pt-BR");

/** Mesmo recuo do catálogo: topo dos resultados logo abaixo das abas sticky. */
export const SEARCH_RESULTS_CLASS =
  "page-container scroll-mt-[150px] pb-20 pt-8 sm:scroll-mt-[164px] sm:pt-10";

/**
 * Busca com a URL como fonte da verdade (?q, ?type, ?page). O campo tem estado
 * local para digitar sem travar; a URL acompanha com debounce via `replace`
 * (não polui o histórico), enquanto abas e páginas usam links normais.
 */
export function SearchView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const state = useMemo(() => parseSearchState(searchParams), [searchParams]);
  const [draft, setDraft] = useState(state.query);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLElement>(null);

  // Último termo que este componente escreveu na URL: o eco dele não deve sobrescrever o campo.
  const lastWritten = useRef(state.query);

  const writeQuery = (next: string) => {
    lastWritten.current = next;
    router.replace(searchHref({ query: next, type: state.type, page: 1 }), { scroll: false });
  };

  // A URL mudou por fora (voltar/avançar, sugestão clicada, busca da Navbar): o campo acompanha.
  useEffect(() => {
    if (state.query === lastWritten.current) return;
    lastWritten.current = state.query;
    setDraft(state.query);
  }, [state.query]);

  // Digitação → URL, com debounce. Trocar o termo sempre volta para a página 1.
  const writeQueryRef = useRef(writeQuery);
  writeQueryRef.current = writeQuery;
  useEffect(() => {
    const next = normalizeQuery(draft);
    if (next === state.query) return;
    const timeout = window.setTimeout(() => writeQueryRef.current(next), DEBOUNCE_MS);
    return () => window.clearTimeout(timeout);
  }, [draft, state.query]);

  const commit = (value: string) => {
    const next = normalizeQuery(value);
    if (next !== state.query) writeQuery(next);
  };

  const clear = () => {
    setDraft("");
    commit("");
    inputRef.current?.focus();
  };

  const results = useSearchResults(state.type, state.query, state.page);
  const counts = useSearchCounts(state.query);
  usePageScroll(state.page, resultsRef);

  // Página fora do intervalo (URL editada à mão): corrige para a última existente.
  const totalPages = results.data?.totalPages;
  useEffect(() => {
    if (!results.isPlaceholderData && totalPages && state.page > totalPages) {
      router.replace(searchHref({ ...state, page: totalPages }), { scroll: false });
    }
  }, [results.isPlaceholderData, router, state, totalPages]);

  const isTyping = normalizeQuery(draft) !== state.query;
  const isRefreshing = results.isPlaceholderData && results.isFetching;
  const data = results.data;

  return (
    <>
      <SearchHero>
        <SearchBar
          ref={inputRef}
          value={draft}
          onChange={setDraft}
          onSubmit={() => {
            commit(draft);
            // No mobile, fecha o teclado para revelar os resultados.
            inputRef.current?.blur();
          }}
          onClear={clear}
          isBusy={isTyping || (state.query.length > 0 && results.isFetching)}
          autoFocus={!state.query}
        />
      </SearchHero>

      {state.query ? (
        <>
          <SearchTabs state={state} counts={counts} />
          <section
            ref={resultsRef}
            aria-label="Resultados da busca"
            className={SEARCH_RESULTS_CLASS}
          >
            {/* Sem resultados, o próprio estado vazio já diz "Nenhum resultado para…". */}
            {(results.isPending || (data?.items.length ?? 0) > 0) && (
              <ResultsSummary
                state={state}
                total={results.isPlaceholderData ? null : data?.totalResults ?? null}
              />
            )}
            {results.isPending ? (
              <CatalogGridSkeleton />
            ) : results.isError && !data ? (
              <CatalogErrorState
                title="Não foi possível concluir a busca."
                onRetry={() => void results.refetch()}
              />
            ) : !data || data.items.length === 0 ? (
              <SearchEmptyState state={state} counts={counts} />
            ) : (
              <>
                <SearchResultsGrid
                  items={data.items}
                  isRefreshing={isRefreshing}
                  label={`Resultados para ${state.query} em ${SEARCH_TYPE_LABELS[state.type]}`}
                  showKind={state.type === "all"}
                />
                <CatalogPagination
                  currentPage={state.page}
                  totalPages={data.totalPages}
                  hrefForPage={(page) => searchHref({ ...state, page })}
                  label="Paginação dos resultados"
                />
              </>
            )}
          </section>
        </>
      ) : (
        <div className="page-container pb-20 pt-2">
          <div className="max-w-5xl">
            <SearchIdleState />
          </div>
        </div>
      )}
    </>
  );
}

/** "1.234 resultados para “duna” · página 2" — linha de contexto acima da grade. */
function ResultsSummary({ state, total }: { state: SearchState; total: number | null }) {
  return (
    <p
      aria-live="polite"
      className="mb-6 flex min-h-6 flex-wrap items-baseline gap-x-2 text-[0.9375rem] text-fg-muted"
    >
      {total === null ? (
        <span aria-hidden="true" className="skeleton-ink inline-block h-4 w-56 rounded" />
      ) : (
        <>
          <span>
            <span className="font-semibold tabular-nums text-fg">
              {numberFormat.format(total)}
            </span>{" "}
            {total === 1 ? "resultado" : "resultados"} para{" "}
            <span className="font-semibold text-fg">“{state.query}”</span>
            {state.type !== "all" && ` em ${SEARCH_TYPE_LABELS[state.type]}`}
          </span>
          {state.page > 1 && (
            <span className="text-sm tabular-nums text-fg-subtle">· página {state.page}</span>
          )}
        </>
      )}
    </p>
  );
}
