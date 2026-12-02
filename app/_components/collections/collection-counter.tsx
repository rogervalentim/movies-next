"use client";

import { COLLECTION_GROUPS, type CollectionConfig } from "./collection-config";
import { useCollection } from "./use-collection";

const numberFormat = new Intl.NumberFormat("pt-BR");

/** Altura reservada igual nos três estados (fallback, carregando, pronto): sem layout shift. */
const ROW_CLASS = "flex min-h-7 items-center gap-2 text-[0.8125rem] font-medium tabular-nums";

export function CollectionCounterFallback() {
  return (
    <div className={ROW_CLASS} aria-hidden="true">
      <span className="skeleton-ink h-3.5 w-44 rounded" />
    </div>
  );
}

/** "Página 2 de 500 · 10.000 filmes" — fica no cabeçalho e anuncia a troca de página. */
export function CollectionCounter({ collection }: { collection: CollectionConfig }) {
  const { page, query } = useCollection(collection);
  const { noun } = COLLECTION_GROUPS[collection.group];
  const data = query.isPlaceholderData ? undefined : query.data;

  if (!data) return <CollectionCounterFallback />;

  return (
    <p className={ROW_CLASS} aria-live="polite">
      <span className="inline-flex items-center gap-2 text-fg">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />
        Página {Math.min(page, data.totalPages)} de {numberFormat.format(data.totalPages)}
      </span>
      {data.totalResults > 0 && (
        <span className="text-fg-subtle">
          · {numberFormat.format(data.totalResults)}{" "}
          {data.totalResults === 1 ? noun.singular : noun.plural}
        </span>
      )}
    </p>
  );
}
