"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/app/_lib/utils";

interface ExpandableTextProps {
  text: string;
  /** Linhas visíveis quando recolhido. */
  lines?: 4 | 5 | 6;
  className?: string;
}

const clampClass = { 4: "line-clamp-4", 5: "line-clamp-5", 6: "line-clamp-6" } as const;

/** Texto longo com "Ler mais / Mostrar menos". O botão só aparece se o texto realmente transborda. */
export function ExpandableText({ text, lines = 6, className }: ExpandableTextProps) {
  const contentId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      if (expanded) return;
      setOverflows(element.scrollHeight - element.clientHeight > 2);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [text, expanded]);

  const paragraphs = text.split(/\n{2,}|\r?\n/).map((part) => part.trim()).filter(Boolean);

  return (
    <div className={className}>
      <div
        id={contentId}
        ref={ref}
        className={cn(
          "space-y-4 text-[1rem] leading-relaxed text-fg/85 sm:text-[1.0625rem]",
          !expanded && clampClass[lines],
        )}
      >
        {paragraphs.map((paragraph, index) => (
          <p key={index} className={cn(!expanded && "inline")}>
            {paragraph}
            {!expanded && index < paragraphs.length - 1 && " "}
          </p>
        ))}
      </div>
      {(overflows || expanded) && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          aria-controls={contentId}
          className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-full px-1 text-sm font-semibold text-fg transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          {expanded ? "Mostrar menos" : "Ler mais"}
          <ChevronDown
            className={cn("size-4 transition-transform motion-reduce:transition-none", expanded && "rotate-180")}
            aria-hidden="true"
          />
        </button>
      )}
    </div>
  );
}
