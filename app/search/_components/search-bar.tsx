"use client";

import { type FormEvent, type KeyboardEvent, forwardRef } from "react";
import { Loader2, Search, X } from "lucide-react";
import { cn } from "@/app/_lib/utils";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  /** Digitação ainda não aplicada à URL ou resultados a caminho. */
  isBusy?: boolean;
  autoFocus?: boolean;
}

/** Altura fixa compartilhada com o fallback do servidor (sem layout shift). */
export const SEARCH_BAR_HEIGHT_CLASS = "h-14 sm:h-16";

export const SEARCH_BAR_SHELL_CLASS = cn(
  SEARCH_BAR_HEIGHT_CLASS,
  "w-full rounded-full border border-white/10 bg-ink-900/70 shadow-e2 backdrop-blur-xl backdrop-saturate-150",
);

/** Campo de busca em destaque: vidro sutil, ✕ para limpar e Esc como atalho. */
export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(function SearchBar(
  { value, onChange, onSubmit, onClear, isBusy = false, autoFocus = false },
  ref,
) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape" && value) {
      event.preventDefault();
      onClear();
    }
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="relative">
      <label htmlFor="search-page-input" className="sr-only">
        Buscar filmes, séries e pessoas
      </label>
      <span className="pointer-events-none absolute left-5 top-1/2 z-10 -translate-y-1/2 text-fg-muted sm:left-6">
        {isBusy ? (
          <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
        ) : (
          <Search className="size-5" aria-hidden="true" />
        )}
      </span>
      <input
        ref={ref}
        id="search-page-input"
        type="search"
        inputMode="search"
        enterKeyHint="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Filmes, séries, atores, diretores…"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        maxLength={100}
        // eslint-disable-next-line jsx-a11y/no-autofocus -- página dedicada à busca: o campo é a ação principal.
        autoFocus={autoFocus}
        className={cn(
          SEARCH_BAR_SHELL_CLASS,
          "pl-14 pr-16 text-base text-fg transition placeholder:text-fg-subtle hover:border-white/20 focus:border-white/25 focus:bg-ink-900/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 sm:pl-16 sm:text-lg [&::-webkit-search-cancel-button]:hidden",
        )}
      />
      {value && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Limpar busca"
          className="absolute right-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-fg-muted transition hover:bg-white/10 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:right-2.5 sm:size-12"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      )}
    </form>
  );
});
