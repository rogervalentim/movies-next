"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { CatalogErrorState } from "../catalog/catalog-error-state";
import { CatalogGrid } from "../catalog/catalog-grid";
import { CatalogGridSkeleton } from "../catalog/catalog-grid-skeleton";
import { CatalogPagination } from "../catalog/catalog-pagination";
import { EmptyCatalogState } from "../catalog/empty-catalog-state";
import { usePageScroll } from "../catalog/use-page-scroll";
import { COLLECTION_GROUPS, type CollectionConfig, collectionHref } from "./collection-config";
import { useCollection } from "./use-collection";

/** Mesmo recuo de rolagem do catálogo: o topo da grade para logo abaixo da barra sticky. */
export const RESULTS_SECTION_CLASS =
  "page-container scroll-mt-[150px] pb-20 pt-8 sm:scroll-mt-[164px] sm:pt-10";

export function CollectionResults({ collection }: { collection: CollectionConfig }) {
  const router = useRouter();
  const { page, query } = useCollection(collection);
  const resultsRef = useRef<HTMLElement>(null);
  const { noun } = COLLECTION_GROUPS[collection.group];

  usePageScroll(page, resultsRef);

  // Página fora do intervalo (URL editada à mão): corrige para a última existente.
  const totalPages = query.data?.totalPages;
  useEffect(() => {
    if (!query.isPlaceholderData && totalPages && page > totalPages) {
      router.replace(collectionHref(collection, totalPages), { scroll: false });
    }
  }, [collection, page, query.isPlaceholderData, router, totalPages]);

  const data = query.data;
  const isRefreshing = query.isPlaceholderData && query.isFetching;
  // Selos #1, #2… só na primeira página das listas ranqueadas (e nunca sobre a página anterior esmaecida).
  const rankFrom = collection.ranked && page === 1 && !query.isPlaceholderData ? 1 : null;

  return (
    <section ref={resultsRef} aria-label={collection.title} className={RESULTS_SECTION_CLASS}>
      {query.isPending ? (
        <CatalogGridSkeleton />
      ) : query.isError && !data ? (
        <CatalogErrorState
          title={`Não foi possível carregar ${collection.title.toLowerCase()}.`}
          onRetry={() => void query.refetch()}
        />
      ) : !data || data.items.length === 0 ? (
        <EmptyCatalogState
          title={`${collection.group === "series" ? "Nenhuma" : "Nenhum"} ${noun.singular} nesta página`}
          description="A lista mudou desde o seu último acesso. Volte ao início para ver o ranking atualizado."
          actionLabel="Voltar à página 1"
          onReset={() => router.push(collection.path, { scroll: false })}
        />
      ) : (
        <>
          <CatalogGrid
            items={data.items}
            isRefreshing={isRefreshing}
            label={`${collection.title}, página ${page}`}
            rankFrom={rankFrom}
          />
          <CatalogPagination
            currentPage={page}
            totalPages={data.totalPages}
            hrefForPage={(target) => collectionHref(collection, target)}
            label={`Paginação de ${collection.title}`}
          />
        </>
      )}
    </section>
  );
}
