import type { Metadata } from "next";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import { SiteNav } from "../components/SiteNav";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap", axes: ["opsz"] });

export const metadata: Metadata = {
  title: { default: "Anchorline pilot", template: "%s | Anchorline pilot" },
  description: "Live results of Anchorline Capital's news-driven paper-trading pilot. Prices are real, the money is not.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="flex min-h-dvh flex-col overflow-x-clip font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2">Skip to content</a>
        <header className="on-hull border-b border-white/10 bg-hull text-white">
          <SiteNav />
        </header>
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">{children}</main>
        <footer className="mx-auto mt-6 flex w-full max-w-6xl flex-wrap justify-between gap-x-6 gap-y-1 border-t border-line px-4 py-8 text-sm text-muted sm:px-6">
          <span>Anchorline Capital · news-driven pilot, 14–18 Dec 2026</span>
          <span>Paper trading only. Not investment advice.</span>
        </footer>
      </body>
    </html>
  );
}
