"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Clapperboard, Menu, Search } from "lucide-react";
import { cn } from "../../_lib/utils";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "../ui/menubar";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";

const movieLinks = [
  { href: "/movies", label: "Explorar filmes" },
  { href: "/movies-trending", label: "Em tendência" },
  { href: "/movies-popular", label: "Populares" },
  { href: "/movies-top-rated", label: "Mais bem avaliados" },
  { href: "/movies-now-playing", label: "Em cartaz" },
];

const serieLinks = [
  { href: "/series", label: "Explorar séries" },
  { href: "/series-trending", label: "Em tendência" },
  { href: "/series-popular", label: "Populares" },
  { href: "/series-top-rated", label: "Mais bem avaliadas" },
  { href: "/series-now-playing", label: "No ar" },
];

const SCROLL_THRESHOLD = 24;

function isSectionActive(pathname: string, section: "movies" | "series") {
  const prefixes = section === "movies" ? ["/movie"] : ["/serie"];
  return prefixes.some((prefix) => pathname.startsWith(prefix));
}

const navItemClass = (active: boolean) =>
  cn(
    "relative inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand data-[state=open]:bg-white/10 data-[state=open]:text-fg",
    active
      ? "text-fg after:absolute after:inset-x-3.5 after:bottom-1.5 after:h-0.5 after:rounded-full after:bg-brand"
      : "text-fg-muted hover:bg-white/10 hover:text-fg",
  );

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  // Em /search a própria página tem a barra em destaque: evita dois campos de busca.
  const onSearchPage = pathname === "/search";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SCROLL_THRESHOLD);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Atalho "/" foca a busca, como em players e catálogos conhecidos.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.isContentEditable ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName ?? "");
      if (event.key === "/" && !isTyping && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        // Em /search, o atalho leva ao campo em destaque da página.
        const pageInput = document.getElementById("search-page-input");
        (pageInput instanceof HTMLInputElement ? pageInput : searchRef.current)?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = query.trim();
    setMenuOpen(false);
    router.push(normalized ? `/search?q=${encodeURIComponent(normalized)}` : "/search");
  }

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300",
        scrolled
          ? "border-b border-line bg-ink-900/70 backdrop-blur-xl backdrop-saturate-150"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <div className="page-container flex h-16 items-center gap-2 sm:h-[72px] sm:gap-4">
        <Link
          href="/"
          aria-label="CineVerse, página inicial"
          className="mr-auto inline-flex min-h-11 items-center gap-2.5 rounded-full pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand lg:mr-4"
        >
          <span className="grid size-9 place-items-center rounded-[10px] bg-brand">
            <Clapperboard className="size-[18px] text-white" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-bold tracking-[-0.02em] text-fg sm:text-xl">
            CineVerse
          </span>
        </Link>

        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-1 lg:mr-auto lg:flex"
        >
          <Link
            href="/"
            aria-current={pathname === "/" ? "page" : undefined}
            className={navItemClass(pathname === "/")}
          >
            Início
          </Link>
          <Menubar className="h-auto gap-1 border-0 bg-transparent p-0">
            {(
              [
                { key: "movies", label: "Filmes", links: movieLinks },
                { key: "series", label: "Séries", links: serieLinks },
              ] as const
            ).map((section) => (
              <MenubarMenu key={section.key}>
                <MenubarTrigger
                  className={navItemClass(isSectionActive(pathname, section.key))}
                >
                  {section.label}
                  <ChevronDown className="size-3.5 opacity-70" aria-hidden="true" />
                </MenubarTrigger>
                <MenubarContent className="min-w-56 rounded-2xl border-line bg-ink-900/95 p-1.5 text-fg shadow-e2 backdrop-blur-xl">
                  {section.links.map((item) => (
                    <MenubarItem
                      key={item.href}
                      asChild
                      className="min-h-10 cursor-pointer rounded-xl px-3 text-fg-muted focus:bg-white/10 focus:text-fg"
                    >
                      <Link href={item.href}>{item.label}</Link>
                    </MenubarItem>
                  ))}
                </MenubarContent>
              </MenubarMenu>
            ))}
          </Menubar>
        </nav>

        <form
          role="search"
          onSubmit={handleSubmit}
          className={cn(
            "hidden w-full max-w-[280px] xl:max-w-[320px]",
            !onSearchPage && "md:block",
          )}
        >
          <label htmlFor="navbar-search" className="sr-only">
            Buscar filmes, séries e pessoas
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 z-10 size-4 -translate-y-1/2 text-fg-muted"
              aria-hidden="true"
            />
            <input
              ref={searchRef}
              id="navbar-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar títulos e pessoas"
              aria-keyshortcuts="/"
              autoComplete="off"
              className="h-11 w-full rounded-full border border-white/10 bg-white/[0.08] pl-11 pr-10 text-sm text-fg placeholder:text-fg-muted backdrop-blur-md transition focus:border-white/25 focus:bg-ink-900/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand [&::-webkit-search-cancel-button]:hidden"
            />
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-white/15 px-1.5 text-[0.6875rem] font-medium text-fg-muted lg:block"
            >
              /
            </kbd>
          </div>
        </form>

        <Link
          href="/search"
          aria-label="Buscar filmes, séries e pessoas"
          className={cn(
            "grid size-11 place-items-center rounded-full text-fg transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand md:hidden",
            onSearchPage && "hidden",
          )}
        >
          <Search className="size-5" aria-hidden="true" />
        </Link>

        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              aria-label="Abrir menu de navegação"
              className="grid size-11 place-items-center rounded-full text-fg transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand lg:hidden"
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
          </SheetTrigger>
          <SheetContent
            side="right"
            className="flex w-[88%] max-w-[380px] flex-col gap-0 border-line bg-ink-950/95 p-0 text-fg backdrop-blur-2xl"
          >
            <SheetHeader className="border-b border-line px-5 py-5 pr-14 text-left">
              <SheetTitle className="font-display text-xl font-bold text-fg">
                CineVerse
              </SheetTitle>
            </SheetHeader>

            <form role="search" onSubmit={handleSubmit} className="border-b border-line p-4">
              <label htmlFor="sheet-search" className="sr-only">
                Buscar filmes, séries e pessoas
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 z-10 size-4 -translate-y-1/2 text-fg-muted"
                  aria-hidden="true"
                />
                <input
                  id="sheet-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Filme, série ou pessoa"
                  autoComplete="off"
                  className="h-12 w-full rounded-full border border-line bg-ink-800 pl-11 pr-4 text-fg placeholder:text-fg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                />
              </div>
            </form>

            <nav aria-label="Navegação mobile" className="scrollbar-none flex-1 space-y-6 overflow-y-auto p-4">
              <SheetClose asChild>
                <Link
                  href="/"
                  aria-current={pathname === "/" ? "page" : undefined}
                  className="flex min-h-12 items-center rounded-xl px-3 font-semibold text-fg hover:bg-ink-800"
                >
                  Início
                </Link>
              </SheetClose>
              {(
                [
                  { title: "Filmes", links: movieLinks },
                  { title: "Séries", links: serieLinks },
                ] as const
              ).map((group) => (
                <div key={group.title}>
                  <h2 className="px-3 pb-2 font-display text-sm font-semibold text-fg-subtle">
                    {group.title}
                  </h2>
                  <ul>
                    {group.links.map((item) => (
                      <li key={item.href}>
                        <SheetClose asChild>
                          <Link
                            href={item.href}
                            aria-current={pathname === item.href ? "page" : undefined}
                            className="flex min-h-11 items-center rounded-xl px-3 text-fg-muted transition hover:bg-ink-800 hover:text-fg aria-[current=page]:text-fg"
                          >
                            {item.label}
                          </Link>
                        </SheetClose>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
