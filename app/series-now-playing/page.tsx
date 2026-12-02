import type { Metadata } from "next";
import { CollectionCatalogView } from "../_components/collections/collection-catalog-view";
import {
  type CollectionPageProps,
  buildCollectionMetadata,
} from "../_components/collections/collection-metadata";

export function generateMetadata({ searchParams }: CollectionPageProps): Metadata {
  return buildCollectionMetadata("series-now-playing", searchParams);
}

export default function SeriesNowPlayingPage() {
  return <CollectionCatalogView slug="series-now-playing" />;
}
