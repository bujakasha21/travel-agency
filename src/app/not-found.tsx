import Link from "next/link";

// Rezervna 404 za adrese izvan [locale] (rijetko: proxy inače sve šalje na jezik).
export default function GlobalNotFound() {
  return (
    <html lang="bs">
      <body style={{ fontFamily: "system-ui, sans-serif", textAlign: "center", padding: "4rem 1rem", color: "#0f1e3d" }}>
        <h1>Stranica nije pronađena</h1>
        <p>
          <Link href="/">Biss Tours — početna</Link>
        </p>
      </body>
    </html>
  );
}
