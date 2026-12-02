import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { cn } from "../../_lib/utils";
import { COLLECTION_GROUPS, type CollectionConfig, collectionsOf } from "./collection-config";

/** Mesmo desenho das pílulas de gênero (GenrePills) e da barra de filtros de /movies. */
const pillClass = (active: boolean) =>
  cn(
    "inline-flex min-h-11 shrink-0 snap-start items-center whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950",
    active
      ? "border-fg bg-fg text-ink-950"
      : "border-line bg-ink-900 text-fg-muted hover:border-white/20 hover:bg-ink-800 hover:text-fg",
  );

/** Barra sticky com as 4 listas irmãs do grupo: troca de coleção com um clique. */
export function CollectionNav({ collection }: { collection: CollectionConfig }) {
  const group = COLLECTION_GROUPS[collection.group];

  return (
    <div className="sticky top-16 z-40 border-y border-line bg-ink-950/75 py-3 backdrop-blur-md backdrop-saturate-150 sm:top-[72px]">
      <nav
        aria-label={`Listas de ${group.label.toLowerCase()}`}
        className="scrollbar-none rail-inset flex snap-x items-center gap-2 overflow-x-auto py-1"
      >
        {collectionsOf(collection.group).map((sibling) => {
          const isActive = sibling.slug === collection.slug;
          return (
            <Link
              key={sibling.slug}
              href={sibling.path}
              aria-current={isActive ? "page" : undefined}
              className={pillClass(isActive)}
            >
              {sibling.pillLabel}
            </Link>
          );
        })}

        <span aria-hidden="true" className="mx-1 h-6 w-px shrink-0 bg-line" />

        <Link
          href={group.explorePath}
          className="inline-flex min-h-11 shrink-0 snap-start items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-sm font-semibold text-fg-muted transition hover:bg-white/10 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          Filtrar por gênero e ano
        </Link>
      </nav>
    </div>
  );
}
