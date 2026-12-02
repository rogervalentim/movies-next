import { Suspense } from "react";
import { Footer } from "../footer";
import { Navbar } from "../home/navbar";
import type { CatalogConfig } from "./catalog-config";
import { DEFAULT_FILTERS } from "./catalog-filters";
import { CatalogExplorer } from "./catalog-explorer";
import { CatalogGridSkeleton } from "./catalog-grid-skeleton";
import { CatalogHeader } from "./catalog-header";

/** Fallback estático com as mesmas dimensões da página (enquanto searchParams resolve). */
function CatalogPageFallback({ config }: { config: CatalogConfig }) {
  return (
    <>
      <CatalogHeader
        config={config}
        filters={DEFAULT_FILTERS}
        genreName={null}
        totalResults={null}
      />
      <div className="h-[118px] border-y border-line bg-ink-950/75" aria-hidden="true" />
      <div className="page-container pb-20 pt-8 sm:pt-10">
        <CatalogGridSkeleton />
      </div>
    </>
  );
}

/** Página completa de catálogo (Navbar + explorer + Footer), usada por /movies e /series. */
export function CatalogPage({ config }: { config: CatalogConfig }) {
  return (
    <div className="bg-ink-950">
      <Navbar />
      <main className="min-h-screen bg-ink-950">
        <Suspense fallback={<CatalogPageFallback config={config} />}>
          <CatalogExplorer config={config} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
