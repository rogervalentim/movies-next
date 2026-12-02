import type { Metadata } from "next";
import { SERIES_CATALOG } from "../_components/catalog/catalog-config";
import { CatalogPage } from "../_components/catalog/catalog-page";

export const metadata: Metadata = {
  title: "Explorar séries",
  description:
    "Explore o catálogo de séries do CineVerse por gênero, ano e nota, com as populares, as melhor avaliadas e as que estão no ar.",
};

export default function SeriesPage() {
  return <CatalogPage config={SERIES_CATALOG} />;
}
