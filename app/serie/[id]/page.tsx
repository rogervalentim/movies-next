import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DetailsShell } from "@/app/_components/details/details-shell";
import {
  buildDetailMetadata,
  getTmdbDetails,
  parseRouteId,
} from "@/app/_components/details/details-server";
import type { TmdbSerieDetails } from "@/app/_components/details/details-types";
import { SerieDetailsView } from "./_components/serie-details-view";

interface SeriePageProps {
  params: { id: string };
}

export async function generateMetadata({ params }: SeriePageProps): Promise<Metadata> {
  const id = parseRouteId(params.id);
  const serie = id ? (await getTmdbDetails<TmdbSerieDetails>(`tv/${id}`)).data : null;
  if (!serie) return { title: "Série" };

  const year = serie.first_air_date?.slice(0, 4);
  return buildDetailMetadata({
    title: year ? `${serie.name} (${year})` : serie.name,
    description: serie.overview,
    imagePath: serie.backdrop_path || serie.poster_path,
    path: `/serie/${id}`,
    type: "video.tv_show",
  });
}

export default async function SeriePage({ params }: SeriePageProps) {
  const id = parseRouteId(params.id);
  if (!id) notFound();

  const { data: serie, missing } = await getTmdbDetails<TmdbSerieDetails>(`tv/${id}`);
  if (missing) notFound();

  return (
    <DetailsShell>
      <SerieDetailsView id={id} initialData={serie} />
    </DetailsShell>
  );
}
