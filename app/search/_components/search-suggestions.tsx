"use client";

import Link from "next/link";
import { ArrowUpRight, TrendingUp } from "lucide-react";
import {
  COLLECTION_GROUPS,
  type CollectionGroup,
  collectionsOf,
} from "@/app/_components/collections/collection-config";
import { searchHref } from "./search-params";
import { useSearchSuggestions } from "./use-search";

const chipClass =
  "inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-line bg-ink-900 px-4 text-sm font-semibold text-fg-muted transition hover:border-white/20 hover:bg-ink-800 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950";

/** Pílulas de "busca rápida" com os títulos em alta da semana. */
export function QuickSearches({ title = "Buscas rápidas" }: { title?: string }) {
  const { suggestions, isLoading } = useSearchSuggestions();

  return (
    <section aria-labelledby="quick-searches-title">
      <h2
        id="quick-searches-title"
        className="flex items-center gap-2 text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-fg-subtle"
      >
        <TrendingUp className="size-4" aria-hidden="true" />
        {title}
      </h2>
      <ul className="mt-3 flex flex-wrap gap-2" aria-busy={isLoading}>
        {isLoading
          ? Array.from({ length: 8 }).map((_, index) => (
              <li key={index} aria-hidden="true" className="skeleton-ink h-11 w-28 rounded-full" />
            ))
          : suggestions.map((suggestion) => (
              <li key={suggestion}>
                <Link
                  href={searchHref({ query: suggestion, type: "all", page: 1 })}
                  scroll={false}
                  className={chipClass}
                >
                  {suggestion}
                </Link>
              </li>
            ))}
      </ul>
    </section>
  );
}

function CollectionLinks({ group }: { group: CollectionGroup }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-fg">{COLLECTION_GROUPS[group].label}</h3>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {collectionsOf(group).map((collection) => (
          <li key={collection.slug} className="h-full">
            <Link
              href={collection.path}
              className="group flex h-full min-h-[4.5rem] items-start justify-between gap-3 rounded-xl border border-line bg-ink-900 p-4 transition hover:border-white/20 hover:bg-ink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950"
            >
              <span className="min-w-0">
                <span className="block text-[0.9375rem] font-semibold text-fg">
                  {collection.title}
                </span>
                <span className="mt-0.5 line-clamp-2 text-[0.8125rem] text-fg-subtle">
                  {collection.description}
                </span>
              </span>
              <ArrowUpRight
                className="mt-0.5 size-4 shrink-0 text-fg-subtle transition group-hover:text-fg"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Estado inicial, sem termo: buscas rápidas + atalhos para as listas temáticas. */
export function SearchIdleState() {
  return (
    <div className="space-y-12">
      <QuickSearches />
      <section aria-labelledby="browse-collections-title">
        <h2
          id="browse-collections-title"
          className="text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-fg-subtle"
        >
          Ou navegue pelas listas
        </h2>
        <div className="mt-4 grid gap-8 xl:grid-cols-2">
          <CollectionLinks group="movies" />
          <CollectionLinks group="series" />
        </div>
      </section>
    </div>
  );
}
