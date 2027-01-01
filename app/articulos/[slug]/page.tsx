import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Icon } from "../../site-chrome";
import { publications } from "../../../lib/content";
import { readPublication } from "../../../lib/publications";
import { getArticleResourceKind } from "../../../lib/publication-links";

type Props = { params: Promise<{ slug: string }> };
type ArticleLinkProps = Pick<React.ComponentProps<"a">, "href" | "children">;

function ArticleLink({ href, children }: ArticleLinkProps) {
  const resourceKind = getArticleResourceKind(href);
  return (
    <a
      href={href}
      rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
      className={resourceKind ? "article-resource-link" : undefined}
    >
      {resourceKind === "github" && <Icon name="GitHub" className="article-resource-icon" />}
      {resourceKind === "npm" && <span className="article-resource-icon-npm" aria-hidden="true">npm</span>}
      {children}
    </a>
  );
}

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
    alternates: { canonical: `/articulos/${slug}` },
    openGraph: {
      title: publication.title,
      description,
      type: "article",
      locale: "es_ES",
      publishedTime: publication.date,
      authors: ["Sergio Hierro"],
      url: `/articulos/${slug}`,
      images: [{ url: publication.image, alt: publication.title }],
    },
    twitter: { card: "summary_large_image", title: publication.title, description, images: [publication.image] },
  };
}

export default async function PublicationPage({ params }: Props) {
  const { slug } = await params;
  const publication = publications.find((entry) => entry.slug === slug);
  if (!publication) notFound();
  const markdown = await readPublication(publication);
  const headingLevels = [...markdown.matchAll(/^(#{2,6})\s/gm)].map((match) => match[1].length);
  const headingShift = headingLevels.length ? Math.min(...headingLevels) - 2 : 0;
  const article = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: publication.title,
    description: publication.description ?? `${publication.title}. Un artículo de Sergio Hierro sobre ${publication.category}.`,
    image: `https://www.sertxito.es${publication.image}`,
    datePublished: publication.date,
    inLanguage: "es",
    author: { "@type": "Person", name: "Sergio Hierro", url: "https://www.sertxito.es" },
    mainEntityOfPage: { "@type": "WebPage", "@id": `https://www.sertxito.es/articulos/${slug}` },
  };
  const heading = (level: 2 | 3 | 4 | 5 | 6) => {
    function MarkdownHeading({ children }: { children?: React.ReactNode }) {
      const Tag = `h${Math.max(2, level - headingShift)}` as "h2";
      return <Tag className={`article-h${level}`}>{children}</Tag>;
    }
    return MarkdownHeading;
  };
  return (
    <main id="lectura" className="article-page" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article) }} />
      <article>
        <header className="article-heading">
          <Link className="article-back" href="/articulos">Todos los artículos</Link>
          <p className="article-eyebrow">{publication.category}</p>
          <h1>{publication.title}</h1>
          <p className="article-byline">Sergio Hierro · Sertxito <span aria-hidden="true">/</span> <time dateTime={publication.date}>{new Date(publication.date).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time></p>
        </header>
        <div className={publication.slug === "microsoft-mvp-el-regalo-fue-el-camino" ? "article-cover article-cover-wide" : "article-cover"}><Image src={publication.image} alt="" fill unoptimized priority /></div>
        <div className={publication.slug === "boost-frontend" ? "article-body article-body-compact-images" : "article-body"}>
          <Markdown skipHtml remarkPlugins={[remarkGfm]} components={{
            h1: heading(2),
            h2: heading(2),
            h3: heading(3),
            h4: heading(4),
            h5: heading(5),
            h6: heading(6),
            a: ArticleLink,
            img: ({ src, alt }) => {
              if (typeof src !== "string" || !/^\/images\/publications\/[\w-]+\.(png|jpg|webp)$/.test(src)) {
                throw new Error(`Imagen de publicación no válida: ${String(src)}`);
              }
              return <Image src={src} alt={alt ?? ""} width={1600} height={publication.slug === "microsoft-mvp-el-regalo-fue-el-camino" ? 800 : 900} unoptimized />;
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
