import type { Metadata } from "next";
import { MOVIES_CATALOG } from "../_components/catalog/catalog-config";
import { CatalogPage } from "../_components/catalog/catalog-page";

export const metadata: Metadata = {
  title: "Explorar filmes",
  description:
    "Explore o catálogo de filmes do CineVerse por gênero, ano e nota, com os populares, os melhor avaliados e os lançamentos.",
};

export default function MoviesPage() {
  return <CatalogPage config={MOVIES_CATALOG} />;
}
