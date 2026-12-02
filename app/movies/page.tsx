import type { Metadata } from "next";
import { Suspense } from "react";
import { Footer } from "../_components/footer";
import { Navbar } from "../_components/home/navbar";
import { DEFAULT_FILTERS } from "./_lib/movie-filters";
import { MoviesExplorer } from "./_components/movies-explorer";
import { MoviesGridSkeleton } from "./_components/movies-grid-skeleton";
import { MoviesHeader } from "./_components/movies-header";

export const metadata: Metadata = {
  title: "Explorar filmes",
  description:
    "Explore o catálogo de filmes do CineVerse por gênero, ano e nota, com os populares, os melhor avaliados e os lançamentos.",
};

/** Fallback estático com as mesmas dimensões da página (enquanto searchParams resolve). */
function MoviesPageFallback() {
  return (
    <>
      <MoviesHeader filters={DEFAULT_FILTERS} genreName={null} totalResults={null} />
      <div className="h-[118px] border-y border-line bg-ink-950/75" aria-hidden="true" />
      <div className="page-container pb-20 pt-8 sm:pt-10">
        <MoviesGridSkeleton />
      </div>
    </>
  );
}

export default function MoviesPage() {
  return (
    <div className="bg-ink-950">
      <Navbar />
      <main className="min-h-screen bg-ink-950">
        <Suspense fallback={<MoviesPageFallback />}>
          <MoviesExplorer />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
