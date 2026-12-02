import Link from "next/link";
import { Clapperboard } from "lucide-react";

const columns = [
  {
    title: "Filmes",
    links: [
      { href: "/movies", label: "Explorar" },
      { href: "/movies-trending", label: "Em tendência" },
      { href: "/movies-top-rated", label: "Mais bem avaliados" },
      { href: "/movies-now-playing", label: "Em cartaz" },
    ],
  },
  {
    title: "Séries",
    links: [
      { href: "/series", label: "Explorar" },
      { href: "/series-trending", label: "Em tendência" },
      { href: "/series-top-rated", label: "Mais bem avaliadas" },
      { href: "/series-now-playing", label: "No ar" },
    ],
  },
];

const linkClass =
  "inline-flex min-h-9 items-center rounded text-sm text-fg-muted transition hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-line bg-ink-900">
      <div className="page-container grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:py-16">
        <div>
          <Link
            href="/"
            aria-label="CineVerse, página inicial"
            className="inline-flex items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <span className="grid size-9 place-items-center rounded-[10px] bg-brand">
              <Clapperboard className="size-[18px] text-white" aria-hidden="true" />
            </span>
            <span className="font-display text-xl font-bold tracking-[-0.02em] text-fg">
              CineVerse
            </span>
          </Link>
          <p className="mt-4 max-w-[36ch] text-sm leading-relaxed text-fg-muted">
            Descubra filmes e séries, veja o que está em alta e encontre a próxima
            sessão.
          </p>
        </div>

        {columns.map((column) => (
          <nav key={column.title} aria-label={`Links de ${column.title.toLowerCase()}`}>
            <h2 className="font-display text-sm font-semibold text-fg">{column.title}</h2>
            <ul className="mt-3">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div>
          <h2 className="font-display text-sm font-semibold text-fg">Projeto</h2>
          <ul className="mt-3">
            <li>
              <Link href="/search" className={linkClass}>
                Buscar
              </Link>
            </li>
            <li>
              <a
                href="https://github.com/rogervalentim/movies-next"
                target="_blank"
                rel="noreferrer"
                className={linkClass}
              >
                Código no GitHub
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="page-container flex flex-col gap-1 py-5 text-xs text-fg-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>© {currentYear} CineVerse</p>
          <p>
            Dados e imagens fornecidos pelo{" "}
            <a
              href="https://www.themoviedb.org/"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-line underline-offset-4 hover:text-fg"
            >
              TMDB
            </a>
            . Este produto usa a API do TMDB, mas não é endossado nem certificado por ele.
          </p>
        </div>
      </div>
    </footer>
  );
}
