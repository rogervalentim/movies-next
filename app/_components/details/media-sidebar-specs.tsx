import type { ReactNode } from "react";
import { cn } from "../../_lib/utils";
import { glassPanel } from "./detail-styles";

export interface SpecItem {
  label: string;
  value: ReactNode | null | undefined;
}

interface MediaSidebarSpecsProps {
  title?: string;
  items: SpecItem[];
  footer?: ReactNode;
  className?: string;
}

/** Ficha técnica em card glass. Linhas sem valor somem em vez de mostrar "—". */
export function MediaSidebarSpecs({
  title = "Ficha técnica",
  items,
  footer,
  className,
}: MediaSidebarSpecsProps) {
  const visible = items.filter(
    (item) => item.value !== null && item.value !== undefined && item.value !== "",
  );

  return (
    <aside aria-labelledby="specs-title" className={cn(glassPanel, "p-5 sm:p-6", className)}>
      <h2
        id="specs-title"
        className="font-display text-[1.25rem] font-semibold leading-tight tracking-[-0.015em] text-fg"
      >
        {title}
      </h2>
      {visible.length > 0 ? (
        <dl className="mt-4 divide-y divide-line">
          {visible.map((item) => (
            <div key={item.label} className="grid gap-1 py-3 first:pt-0 last:pb-0">
              <dt className="text-[0.8125rem] font-medium text-fg-subtle">{item.label}</dt>
              <dd className="text-[0.9375rem] leading-snug text-fg tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-4 text-sm text-fg-muted">Nenhuma informação técnica cadastrada.</p>
      )}
      {footer && <div className="mt-5 border-t border-line pt-5">{footer}</div>}
    </aside>
  );
}
