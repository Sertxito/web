import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { publications, videoPlaylists } from "@/lib/content";
import { ContentCarousel } from "../../content-carousel";
import { VideoPlaylist } from "../../video-playlist";
import sertxitoLabArtwork from "../../SertxitoLab.png";
import iaiaYoArtwork from "../../iaiaYo.png";
import techRidersTalksArtwork from "../../talks.jpg";

export const metadata: Metadata = {
  title: "Contenido · Sertxito",
  description: "Artículos para profundizar y vídeos para experimentar, conversar y acercar la tecnología a las personas.",
  alternates: { canonical: "/contenido" },
};

const videoSections = [
  {
    playlist: videoPlaylists[0],
    artwork: sertxitoLabArtwork,
    artworkAlt: "SertxitoLab: laboratorio de tecnología, código y experimentación",
  },
  {
    playlist: videoPlaylists[1],
    artwork: iaiaYoArtwork,
    artworkAlt: "iaiaYo: conversaciones, experiencias e ideas sin filtros",
  },
  {
    playlist: videoPlaylists[3],
    artwork: techRidersTalksArtwork,
    artworkAlt: "Tech Riders Talks",
  },
] as const;

export default function ContentPage() {
  return (
    <main id="lectura" tabIndex={-1}>
      <header className="archive-heading content-heading">
        <p className="article-eyebrow">Compartir lo aprendido</p>
        <h1>Contenido<span>.</span></h1>
        <p>Aquí conviven las ideas que escribo y las que compartimos en vídeo. Artículos para profundizar en arquitectura, IA y desarrollo; canales para experimentar, conversar y acercar la tecnología a las personas.</p>
      </header>
      <section className="content-collection" aria-labelledby="content-articles-title">
        <header className="community-heading"><div><h2 id="content-articles-title">Artículos</h2></div><Link className="button-outline" href="/articulos">Ver todos</Link></header>
        <ContentCarousel title="Artículos">{publications.slice(0, 4).map((publication) => (
          <li key={publication.slug}><Link className="archive-card panel" href={`/articulos/${publication.slug}`}>
            <div className="archive-cover"><Image src={publication.image} alt="" fill sizes="(max-width: 760px) 85vw, 380px" /></div>
            <div className="archive-copy"><p className="article-eyebrow">{publication.category}</p><h3>{publication.title}</h3><span className="archive-read">Leer artículo</span></div>
          </Link></li>
        ))}</ContentCarousel>
      </section>
      <header className="content-youtube-heading"><h2>Vídeos en YouTube</h2><a className="feature-link" href="https://www.youtube.com/@sertxito" target="_blank" rel="noopener noreferrer">Visitar el canal</a></header>
      {videoSections.map((section, index) => (
        <VideoPlaylist
          key={section.playlist.id}
          playlist={section.playlist}
          artwork={section.artwork}
          artworkAlt={section.artworkAlt}
          reverse={index % 2 === 1}
        />
      ))}
    </main>
  );
}
