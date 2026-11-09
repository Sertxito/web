import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import { publications } from "../../../lib/content";
import { readPublication } from "../../../lib/publications";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return publications.map(({ slug }) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const publication = publications.find((entry) => entry.slug === slug);
  if (!publication) notFound();
  const description = publication.description ?? `${publication.title}. Un artículo de Sergio Hierro sobre ${publication.category}.`;
  return {
    title: `${publication.title} · Sertxito`,
    description,
    openGraph: {
      title: publication.title,
      description,
      type: "article",
      locale: "es_ES",
      publishedTime: publication.date,
      authors: ["Sergio Hierro"],
    },
  };
}

export default async function PublicationPage({ params }: Props) {
  const { slug } = await params;
  const publication = publications.find((entry) => entry.slug === slug);
  if (!publication) notFound();
  const markdown = await readPublication(publication);
  const headingLevels = [...markdown.matchAll(/^(#{2,6})\s/gm)].map((match) => match[1].length);
  const headingShift = headingLevels.length ? Math.min(...headingLevels) - 2 : 0;
  const heading = (level: 2 | 3 | 4 | 5 | 6) => {
    function MarkdownHeading({ children }: { children?: React.ReactNode }) {
      const Tag = `h${Math.max(2, level - headingShift)}` as "h2";
      return <Tag className={`article-h${level}`}>{children}</Tag>;
    }
    return MarkdownHeading;
  };
  return (
    <main id="lectura" className="article-page" tabIndex={-1}>
      <article>
        <header className="article-heading">
          <Link className="article-back" href="/articulos">Todos los artículos</Link>
          <p className="article-eyebrow">{publication.category}</p>
          <h1>{publication.title}</h1>
          <p className="article-byline">Sergio Hierro · Sertxito <span aria-hidden="true">/</span> <time dateTime={publication.date}>{new Date(publication.date).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time></p>
        </header>
        <div className="article-cover"><Image src={publication.image} alt="" fill unoptimized priority /></div>
        <div className="article-body">
          <Markdown skipHtml components={{
            h1: heading(2),
            h2: heading(2),
            h3: heading(3),
            h4: heading(4),
            h5: heading(5),
            h6: heading(6),
            a: ({ href, children }) => <a href={href} rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}>{children}</a>,
            img: ({ src, alt }) => {
              if (typeof src !== "string" || !/^\/images\/publications\/[\w-]+\.(png|jpg|webp)$/.test(src)) {
                throw new Error(`Imagen de publicación no válida: ${String(src)}`);
              }
              return <Image src={src} alt={alt ?? ""} width={1600} height={900} unoptimized />;
            },
          }}>{markdown}</Markdown>
        </div>
        <footer className="article-end">
          <p>Gracias por leer.</p>
          {publication.sourceUrl && <p className="article-provenance">Este artículo se publicó originalmente en <a href={publication.sourceUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>. Ahora también puedes leerlo completo aquí.</p>}
          <Link className="button-outline" href="/articulos">Más artículos</Link>
        </footer>
      </article>
    </main>
  );
}
