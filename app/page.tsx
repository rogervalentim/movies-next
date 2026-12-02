import { Footer } from "./_components/footer";
import { GenreRow } from "./_components/home/genre-row";
import { HeroBanner } from "./_components/home/hero-banner";
import { MovieRow } from "./_components/home/movie-row";
import { Navbar } from "./_components/home/navbar";

export default function Home() {
  return (
    <div className="bg-ink-950">
      <Navbar />
      <main className="bg-ink-950">
        <HeroBanner contentType="movie" />

        <div className="relative z-10 -mt-4 space-y-12 sm:space-y-14 lg:-mt-6 lg:space-y-[4.5rem]">
          <MovieRow
            title="Top 10 da semana"
            description="Os filmes mais vistos e comentados nos últimos sete dias."
            endpoint="trending/movie/week"
            mediaType="movie"
            variant="ranked"
            viewAllHref="/movies-trending"
          />
          <GenreRow />
          <MovieRow
            title="Aclamados pela crítica"
            description="As maiores notas de todos os tempos no TMDB."
            endpoint="movie/top_rated"
            mediaType="movie"
            viewAllHref="/movies-top-rated"
          />
          <MovieRow
            title="Nos cinemas agora"
            description="Estreias em cartaz nas salas."
            endpoint="movie/now_playing"
            mediaType="movie"
            viewAllHref="/movies-now-playing"
          />
          <MovieRow
            title="Séries em alta"
            description="As temporadas que todo mundo está maratonando hoje."
            endpoint="trending/tv/day"
            mediaType="tv"
            viewAllHref="/series-trending"
            viewAllLabel="Ver todas"
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}
