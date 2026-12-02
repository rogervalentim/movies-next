import type { Metadata } from "next";
import { COLLECTIONS, type CollectionSlug, parseCollectionPage } from "./collection-config";

export interface CollectionPageProps {
  searchParams: Record<string, string | string[] | undefined>;
}

/**
 * Metadata por coleção. A página 1 é a canônica; as demais ganham "Página N" no título
 * e canonical próprio, para não competirem entre si nos buscadores.
 */
export function buildCollectionMetadata(
  slug: CollectionSlug,
  searchParams: CollectionPageProps["searchParams"],
): Metadata {
  const collection = COLLECTIONS[slug];
  const page = parseCollectionPage(searchParams.page);
  const title = page > 1 ? `${collection.title} · Página ${page}` : collection.title;
  const canonical = page > 1 ? `${collection.path}?page=${page}` : collection.path;

  return {
    title,
    description: collection.metaDescription,
    alternates: { canonical },
    openGraph: {
      title,
      description: collection.metaDescription,
      type: "website",
      url: canonical,
    },
    twitter: { card: "summary", title, description: collection.metaDescription },
  };
}
