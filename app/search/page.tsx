import type { Metadata } from "next";
import { Suspense } from "react";
import { Footer } from "../_components/footer";
import { Navbar } from "../_components/home/navbar";
import { SEARCH_BAR_SHELL_CLASS } from "./_components/search-bar";
import { SearchHero } from "./_components/search-hero";
import { parseSearchState } from "./_components/search-params";
import { SearchView } from "./_components/search-view";

interface SearchPageProps {
  searchParams: Record<string, string | string[] | undefined>;
}

export function generateMetadata({ searchParams }: SearchPageProps): Metadata {
  const { query } = parseSearchState(searchParams);
  return {
    title: query ? `Busca: ${query}` : "Buscar",
    description: query
      ? `Filmes, séries e pessoas para “${query}” no CineVerse.`
      : "Busque filmes, séries, atores e diretores no CineVerse.",
    alternates: { canonical: "/search" },
    // Páginas de resultado são infinitas e voláteis: fora do índice, mas links seguidos.
    robots: query ? { index: false, follow: true } : undefined,
  };
}

/** Mesmas dimensões do cabeçalho real enquanto `searchParams` resolve no cliente. */
function SearchFallback() {
  return (
    <SearchHero>
      <div className={SEARCH_BAR_SHELL_CLASS} aria-hidden="true" />
    </SearchHero>
  );
}

export default function SearchPage() {
  return (
    <div className="bg-ink-950">
      <Navbar />
      <main className="min-h-screen bg-ink-950">
        <Suspense fallback={<SearchFallback />}>
          <SearchView />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
