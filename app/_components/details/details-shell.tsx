import type { ReactNode } from "react";
import { Footer } from "../footer";
import { Navbar } from "../home/navbar";

/** Moldura comum às páginas de detalhe: mesma Navbar e Footer da Home e do catálogo. */
export function DetailsShell({ children }: { children: ReactNode }) {
  return (
    <div className="bg-ink-950">
      <Navbar />
      <main className="min-h-screen bg-ink-950">{children}</main>
      <Footer />
    </div>
  );
}
