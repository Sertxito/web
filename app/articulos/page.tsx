import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { publications } from "../../lib/content";

export const metadata: Metadata = {
  title: "Artículos · Sertxito",
  description: "Artículos de Sergio Hierro sobre arquitectura, inteligencia artificial y tecnología. Texto completo y recursos en su propia web.",
  alternates: { canonical: "/articulos" },
};

export default function PublicationsPage() {
  return (
    <main id="lectura" className="publication-archive" tabIndex={-1}>
      <header className="archive-heading">
        <p className="article-eyebrow">Ideas, decisiones y experiencia</p>
        <h1>Artículos<span>.</span></h1>
        <p>Arquitectura, inteligencia artificial y tecnología con criterio. Un espacio propio para compartir lo aprendido.</p>
      </header>
      <ul className="archive-grid">
        {publications.map((publication) => (
          <li key={publication.slug}>
            <Link className="archive-card panel" href={`/articulos/${publication.slug}`}>
              <div className="archive-cover"><Image src={publication.image} alt="" fill sizes="(max-width: 760px) 90vw, (max-width: 1000px) 45vw, 384px" /></div>
              <div className="archive-copy">
                <p className="article-eyebrow">{publication.category}</p>
                <h2>{publication.title}</h2>
                <time dateTime={publication.date}>{new Date(publication.date).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time>
                <span className="archive-read">Leer artículo</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
