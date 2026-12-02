import type { Metadata } from "next";
import { CollectionCatalogView } from "../_components/collections/collection-catalog-view";
import {
  type CollectionPageProps,
  buildCollectionMetadata,
} from "../_components/collections/collection-metadata";

export function generateMetadata({ searchParams }: CollectionPageProps): Metadata {
  return buildCollectionMetadata("movies-top-rated", searchParams);
}

export default function MoviesTopRatedPage() {
  return <CollectionCatalogView slug="movies-top-rated" />;
}
