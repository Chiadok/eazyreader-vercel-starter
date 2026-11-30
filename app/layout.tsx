import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "EazyReader starter",
  description: "Try EazyReader with the Vercel AI SDK. Free for Mac and PC.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="page">
          <header className="top">
            <div>
              <Link href="/" className="brand">
                EazyReader starter
              </Link>
              <p className="tagline">A free Markdown reader for Mac and PC</p>
            </div>
            <nav aria-label="Pages">
              <Link href="/">Chat</Link>
              <Link href="/demo">Markdown demo</Link>
              <a href="https://eazyreader.ai" rel="noreferrer">
                eazyreader.ai
              </a>
            </nav>
          </header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
