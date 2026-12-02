import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { ReactQueryProvider } from "./react-query-provider";
import { ScrollTop } from "./_components/scroll-top";

export const metadata: Metadata = {
  title: {
    default: "CineVerse — Filmes e séries",
    template: "%s | CineVerse",
  },
  description:
    "Descubra filmes e séries, explore tendências e encontre sua próxima história no CineVerse.",
};

const displayFont = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={displayFont.variable}>
      <body>
        <ReactQueryProvider>
          {children}
          <ScrollTop />
        </ReactQueryProvider>
      </body>
    </html>
  );
}
