import type { Metadata } from "next";
import Link from "next/link";
import { profile, talks, videoPlaylists } from "@/lib/content";
import { VideoPlaylist } from "../../video-playlist";

export const metadata: Metadata = {
  title: "Sesiones · Sertxito",
  description: "Sesiones prácticas de Sergio Hierro sobre tecnología, Power Skills y experiencias reales del sector.",
  alternates: { canonical: "/sesiones" },
};

export default function SessionsPage() {
  return (
    <main id="lectura" tabIndex={-1}>
      <header className="archive-heading session-heading">
        <p className="article-eyebrow">Experiencias reales, decisiones y demos</p>
        <h1>Sesiones<span>.</span></h1>
        <p>Comparto sesiones centradas en dos ámbitos: tecnología y Power Skills, siempre desde una perspectiva práctica y basada en experiencia real.</p>
        <p>En la parte técnica, abordo arquitectura, desarrollo e innovación a través de código, demos y casos reales: desde la integración de agentes y la evolución de APIs hasta soluciones de IA, cloud e IoT.</p>
        <p>En Power Skills, comparto aprendizajes y experiencias alrededor del crecimiento profesional, la comunicación, el liderazgo y las habilidades que nos ayudan a desenvolvernos mejor en el sector tecnológico.</p>
        <p className="session-community-link"><Link href="/comunidad#comunidades">Conoce las comunidades y encuentros</Link>.</p>
      </header>
      <ul className="archive-grid section-cards session-grid">{talks.map((talk) => (
        <li className="panel" key={talk.href}><h2>{talk.title}</h2><p>{talk.description}</p><a className="feature-link" href={talk.href} target="_blank" rel="noopener noreferrer">Ver detalle en Sessionize</a></li>
      ))}</ul>
      <a className="button-outline section-action" href={profile.sourceUrl} target="_blank" rel="noopener noreferrer">Catálogo completo en Sessionize</a>
      <div className="session-recordings">{videoPlaylists.filter((playlist) => playlist.title === "Sesiones").map((playlist) => <VideoPlaylist key={playlist.id} playlist={playlist} heading="Sesiones para ver a tu ritmo" />)}</div>
    </main>
  );
}
