"use client";

import { useSearchParams } from "next/navigation";
import { useMediaPage } from "../catalog/use-catalog";
import { type CollectionConfig, parseCollectionPage } from "./collection-config";

/** Página atual (da URL) + dados da lista. Contador e grade chamam o mesmo hook: uma só requisição. */
export function useCollection(collection: CollectionConfig) {
  const page = parseCollectionPage(useSearchParams().get("page"));
  const query = useMediaPage(collection.endpoint, { page: String(page) }, collection.mediaType);
  return { page, query };
}
