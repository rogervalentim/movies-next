import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Footer } from "../footer";
import { Navbar } from "../home/navbar";
import { CatalogGridSkeleton } from "../catalog/catalog-grid-skeleton";
import { COLLECTION_GROUPS, COLLECTIONS, type CollectionSlug } from "./collection-config";
import { CollectionCounter, CollectionCounterFallback } from "./collection-counter";
import { CollectionNav } from "./collection-nav";
import { CollectionResults, RESULTS_SECTION_CLASS } from "./collection-results";

/**
 * Template único das 8 listas temáticas (/movies-trending … /series-now-playing).
 * Cabeçalho e navegação irmã saem prontos do servidor; só contador e grade
 * dependem de `?page=` e ficam em Suspense, com fallbacks do mesmo tamanho.
 */
export function CollectionCatalogView({ slug }: { slug: CollectionSlug }) {
  const collection = COLLECTIONS[slug];
  const group = COLLECTION_GROUPS[collection.group];

  return (
    <div className="bg-ink-950">
      <Navbar />
      <main className="min-h-screen bg-ink-950">
        <header className="page-container pb-6 pt-24 sm:pb-8 sm:pt-28 lg:pt-32">
          <nav aria-label="Trilha de navegação">
            <ol className="flex flex-wrap items-center gap-1 text-[0.8125rem] font-medium text-fg-subtle">
              <li>
                <Link href="/" className="rounded transition hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
                  Início
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="size-3.5" />
              </li>
              <li>
                <Link
                  href={group.explorePath}
                  className="rounded transition hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  {group.label}
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="size-3.5" />
              </li>
              <li aria-current="page" className="text-fg-muted">
                {collection.pillLabel}
              </li>
            </ol>
          </nav>

          <h1 className="mt-3 font-display text-[2rem] font-bold leading-[1.05] tracking-[-0.03em] text-fg sm:text-[2.75rem] lg:text-[3.25rem]">
            {collection.title}
          </h1>
          <p className="mt-2 max-w-[56ch] text-[0.9375rem] text-fg-muted sm:text-base">
            {collection.description}
          </p>

          <div className="mt-5">
            <Suspense fallback={<CollectionCounterFallback />}>
              <CollectionCounter collection={collection} />
            </Suspense>
          </div>
        </header>

        <CollectionNav collection={collection} />

        <Suspense
          fallback={
            <div className={RESULTS_SECTION_CLASS}>
              <CatalogGridSkeleton />
            </div>
          }
        >
          <CollectionResults collection={collection} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
