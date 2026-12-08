import type { Metadata, Viewport } from "next";
import Link from "next/link";
import Motion from "@/components/Motion";
import Nav from "@/components/Nav";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/instrument-sans";
import "@fontsource/dela-gothic-one/400.css";
import "./globals.css";

export const metadata: Metadata = { title: "Monomi Daily 物見", description: "Veille tech du jour et digest du matin" };

export const viewport: Viewport = { themeColor: "#090b10" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <Motion>
        <div className="wrap">
          <header className="top">
            <Link href="/" className="brand"><img src="/icons/icon-192.png" alt="" width={52} height={52} /><span><i lang="ja">物見</i> <b>Monomi</b> Daily</span></Link>
            <Nav />
          </header>
          {children}
        </div>
        </Motion>
      </body>
    </html>
  );
}
