import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/newsreader/wght-italic.css";
import "@fontsource-variable/instrument-sans";
import "./globals.css";

export const metadata: Metadata = { title: "Monomi Daily 物見", description: "Veille tech du jour et digest du matin" };

export const viewport: Viewport = { themeColor: "#090b10" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <div className="wrap">
          <header className="top">
            <Link href="/" className="brand">物見 <b>Monomi Daily</b></Link>
            <nav aria-label="Navigation">
              <Link href="/">Articles</Link>
              <Link href="/favoris">Favoris</Link>
              <Link href="/digest">Digest</Link>
              <Link href="/ecouter">À écouter</Link>
              <Link href="/sources">Sources</Link>
            </nav>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
