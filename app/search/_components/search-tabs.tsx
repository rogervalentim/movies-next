import Link from "next/link";
import { cn } from "@/app/_lib/utils";
import {
  SEARCH_TYPES,
  SEARCH_TYPE_LABELS,
  type SearchState,
  type SearchType,
  searchHref,
} from "./search-params";

interface SearchTabsProps {
  state: SearchState;
  counts: Record<SearchType, number | null>;
}

const compactFormat = new Intl.NumberFormat("pt-BR", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** Abas sticky logo abaixo da Navbar. Cada aba é um link (?type=), então volta/avança funcionam. */
export function SearchTabs({ state, counts }: SearchTabsProps) {
  return (
    <div className="sticky top-16 z-40 border-y border-line bg-ink-950/75 py-3 backdrop-blur-md backdrop-saturate-150 sm:top-[72px]">
      <nav aria-label="Filtrar resultados por tipo" className="page-container">
        <ul className="scrollbar-none -mx-1 flex gap-1 overflow-x-auto px-1 py-1 sm:w-fit sm:rounded-full sm:border sm:border-line sm:bg-ink-900 sm:p-1">
          {SEARCH_TYPES.map((type) => {
            const isActive = state.type === type;
            const count = counts[type];
            return (
              <li key={type} className="shrink-0">
                <Link
                  href={searchHref({ ...state, type, page: 1 })}
                  scroll={false}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:min-h-9 sm:px-3.5",
                    isActive
                      ? "bg-fg text-ink-950 sm:bg-ink-700 sm:text-fg sm:shadow-e1"
                      : "border border-line bg-ink-900 text-fg-muted hover:text-fg sm:border-0 sm:bg-transparent",
                  )}
                >
                  {SEARCH_TYPE_LABELS[type]}
                  {count === null ? (
                    <span aria-hidden="true" className="skeleton-ink h-4 w-6 rounded-full" />
                  ) : (
                    <span
                      className={cn(
                        "min-w-6 rounded-full px-1.5 text-center text-xs tabular-nums",
                        isActive
                          ? "bg-ink-950/10 sm:bg-white/10"
                          : "bg-white/[0.06] text-fg-subtle",
                        count === 0 && "opacity-60",
                      )}
                    >
                      <span className="sr-only">(</span>
                      {compactFormat.format(count)}
                      <span className="sr-only"> resultados)</span>
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
