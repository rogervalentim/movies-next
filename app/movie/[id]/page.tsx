import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DetailsShell } from "@/app/_components/details/details-shell";
import {
  buildDetailMetadata,
  getTmdbDetails,
  parseRouteId,
} from "@/app/_components/details/details-server";
import type { TmdbMovieDetails } from "@/app/_components/details/details-types";
import { MovieDetailsView } from "./_components/movie-details-view";

interface MoviePageProps {
  params: { id: string };
}

export async function generateMetadata({ params }: MoviePageProps): Promise<Metadata> {
  const id = parseRouteId(params.id);
  const movie = id ? (await getTmdbDetails<TmdbMovieDetails>(`movie/${id}`)).data : null;
  if (!movie) return { title: "Filme" };

  const year = movie.release_date?.slice(0, 4);
  return buildDetailMetadata({
    title: year ? `${movie.title} (${year})` : movie.title,
    description: movie.overview,
    imagePath: movie.backdrop_path || movie.poster_path,
    path: `/movie/${id}`,
    type: "video.movie",
  });
}

export default async function MoviePage({ params }: MoviePageProps) {
  const id = parseRouteId(params.id);
  if (!id) notFound();

  const { data: movie, missing } = await getTmdbDetails<TmdbMovieDetails>(`movie/${id}`);
  if (missing) notFound();

  return (
    <DetailsShell>
      <MovieDetailsView id={id} initialData={movie} />
    </DetailsShell>
  );
}
