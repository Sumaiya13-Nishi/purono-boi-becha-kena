import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Purono Boi Becha-Kena | Buy & sell used books in Bangladesh", template: "%s | Purono Boi Becha-Kena" },
  description:
    "Purono Boi Becha-Kena is a marketplace to buy and sell second-hand books across Bangladesh: textbooks, Bangla literature, admission and job prep, and more.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col font-sans">
        <Header />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
        <footer className="border-t border-stone-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-stone-500 sm:flex-row sm:justify-between">
            <p>© {new Date().getFullYear()} Purono Boi Becha-Kena · পুরনো বই বেচা-কেনা. Give books a second life.</p>
            <p className="flex gap-4">
              <Link href="/books" className="hover:text-stone-800">Browse</Link>
              <Link href="/sell" className="hover:text-stone-800">Sell</Link>
              <Link href="/safety" className="hover:text-stone-800">Safety tips</Link>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
