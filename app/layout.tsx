import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = {
  title: "McQuilter — A History of Quilts, and a Simulator to Make Your Own",
  description: "Every common quilt style, the history of quilting, and a free simulator to design a quilt in your own colours and patterns — saveable and shareable.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site">
        <Link className="brand" href="/">🧵 McQuilter</Link>
        <nav>
          <Link href="/history">History</Link>
          <Link href="/quilts">Every quilt</Link>
          <Link href="/simulator">Simulator</Link>
          <Link href="/gallery">Gallery</Link>
          <Link href="/learn">Learn</Link>
          <Link href="/interactive">Interactive</Link>
          <Link href="/techniques">Techniques</Link>
          <Link href="/archive">Archive</Link>
          <Link href="/save">Save</Link>
          <Link href="/share">Share</Link>
        </nav>
      </header>
      <main id="main">{children}</main>
      <footer>
        McQuilter is a static site — no account, no tracking, no server. Your designs live in your browser until you choose to export them.
        <br />The simulator&apos;s cutting list adds a ¼″ seam allowance; curved and appliqué pieces need templates. Sew one test block before cutting a whole quilt.
      </footer>
    </body></html>
  );
}
