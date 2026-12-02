import { cache } from "react";
import type { Metadata } from "next";
import { buildTmdbUrl } from "../home/tmdb-url";
import { tmdbImage } from "../home/media-adapter";

interface DetailsResult<T> {
  data: T | null;
  /** O TMDB respondeu 404: a página deve virar not-found. */
  missing: boolean;
}

/**
 * Busca de detalhe no servidor (mesma URL do cliente). Alimenta o `generateMetadata`
 * e semeia o React Query, para o Hero chegar renderizado no HTML. O `cache` do React
 * deduplica a chamada entre metadata e página. Falhas de rede viram `data: null`:
 * o cliente refaz a busca e mostra o próprio estado de erro.
 */
const fetchDetails = cache(async (endpoint: string): Promise<DetailsResult<unknown>> => {
  try {
    const response = await fetch(buildTmdbUrl(endpoint), { next: { revalidate: 3600 } });
    if (response.status === 404) return { data: null, missing: true };
    if (!response.ok) return { data: null, missing: false };
    return { data: await response.json(), missing: false };
  } catch {
    return { data: null, missing: false };
  }
});

export async function getTmdbDetails<T>(endpoint: string): Promise<DetailsResult<T>> {
  return (await fetchDetails(endpoint)) as DetailsResult<T>;
}

/** IDs de rota precisam ser inteiros positivos; qualquer outra coisa vira 404. */
export function parseRouteId(id: string) {
  const parsed = Number(id);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

interface DetailMetadataInput {
  title: string;
  description?: string | null;
  imagePath?: string | null;
  path: string;
  type: "video.movie" | "video.tv_show" | "profile";
}

export function buildDetailMetadata({
  title,
  description,
  imagePath,
  path,
  type,
}: DetailMetadataInput): Metadata {
  const text = description?.trim()
    ? description.trim().slice(0, 200)
    : `Veja detalhes, elenco e onde começar com ${title} no CineVerse.`;
  const image = imagePath ? tmdbImage(imagePath, "w1280") : undefined;

  return {
    title,
    description: text,
    alternates: { canonical: path },
    openGraph: {
      title,
      description: text,
      // O Next aceita só "website"/"article"/"profile"/... em `type`; video.* vai como website.
      type: type === "profile" ? "profile" : "website",
      images: image ? [{ url: image, alt: title }] : undefined,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description: text,
      images: image ? [image] : undefined,
    },
  };
}
