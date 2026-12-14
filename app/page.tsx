import Image from "next/image";
import Link from "next/link";
import { Icon, SiteHeader, SiteFooter, type IconName } from "./site-chrome";
import { AnimatedMetric } from "./animated-metric";
import quoteImage from "./tecnologia-potente-mejora-vida-personas.png";
import portrait from "./Sertxito.png";
import {
  community,
  impactMetrics,
  placeholders,
  profile,
  publications,
  upcomingEvents,
  videoPlaylists,
  youtubeThumbnailUrl,
  youtubeVideoUrl,
} from "@/lib/content";

const videoPublications = videoPlaylists.flatMap((playlist) => {
  const category = playlist.title === "Tech Riders Talks" ? "Pódcast · Tech Riders Talks" : playlist.title === "Sesiones" ? "Sesión" : null;
  if (!category) return [];
  return playlist.videos.flatMap((video) => {
    if (!video.publishedAt) return [];
    return [{
      title: video.title,
      category,
      date: video.announcedAt ?? video.publishedAt,
      image: youtubeThumbnailUrl(video.id),
      href: youtubeVideoUrl(video.id, playlist.id),
      external: true,
    }];
  });
});

const latestPublications = [
  ...publications.map(({ slug, title, category, date, image }) => ({
    title,
    category,
    date,
    image,
    href: `/articulos/${slug}`,
    external: false,
  })),
  ...videoPublications,
].toSorted((left, right) => right.date.localeCompare(left.date)).slice(0, 5);

const interests: readonly { name: string; icon: IconName }[] = [
  { name: "Cloud & Azure", icon: "cloud" },
  { name: "Arquitectura & Desarrollo", icon: "code" },
  { name: "IA & Agentic Engineering", icon: "chip" },
  { name: "Ingeniería & Resolución de problemas", icon: "gauge" },
  { name: "Talento & Aprendizaje", icon: "graduation" },
  { name: "Comunidad", icon: "people" },
  { name: "Innovación & Experimentación", icon: "rocket" },
];

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#principal">Saltar al contenido</a>
      <SiteHeader home />

      <main id="principal" className="shell" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="hero-greeting">¡Hola! Soy</p>
            <h1 id="hero-title">Sergio <span>Hierro</span></h1>
            <p className="hero-subtitle">Tecnología con propósito. Personas en el centro.</p>
            <p className="hero-role">{profile.role} · {profile.location}</p>
            <div className="hero-biography" id="sobre-mi">
                {profile.introduction.map((sentence) => <p key={sentence}>{sentence}</p>)}
            </div>
            <div className="hero-actions"><Link className="button-primary" href="/sobre-mi">Conoce a la persona detrás del código</Link></div>
          </div>
          <div className="hero-portrait-area">
            <Image src={portrait} alt="Sergio Hierro, Sertxito, con una camiseta de Tech Riders." fill sizes="(max-width: 760px) 100vw, 65vw" priority />
          </div>
          <div className="hero-note">
            <p>TECNOLOGÍA<br />PERSONAS<br /><span className="hero-hashtag">#NosPaganPorPensar</span></p>
            <span className="handline" aria-hidden="true" />
          </div>
        </section>

        <section className="stats-bar panel" aria-label="Impacto y trayectoria">
          <ul>{impactMetrics.map((metric) => <li key={metric.label} className={metric.value === "∞" ? "metric-infinity" : undefined}><Icon name={metric.icon} /><div>{metric.value === "∞" ? <strong>{metric.value}</strong> : <AnimatedMetric value={metric.value} />}<span>{metric.label}</span></div></li>)}</ul>
          <blockquote>“Lo que aprendemos tiene más valor cuando lo compartimos”</blockquote>
        </section>

        <section className="feature-grid" aria-label="Explora el sitio">
          <article className="feature-card panel tone-blue" id="sesiones">
            <div className="feature-heading"><span className="icon-tile"><Icon name="cube" /></span><h2>Sesiones</h2></div>
            <p>Arquitectura en la nube, Azure, decisiones y experiencias llevadas a la práctica.</p>
            <Link className="feature-link" href="/sesiones">Ver sesiones</Link>
          </article>
          <article className="feature-card panel tone-teal" id="proyectos">
            <div className="feature-heading"><span className="icon-tile"><Icon name="code" /></span><h2>Proyectos</h2></div>
            <p>Implementación, herramientas y repositorios: la práctica como evidencia.</p>
            <Link className="feature-link" href="/proyectos">Explorar proyectos</Link>
          </article>
          <article className="feature-card panel tone-violet" id="contenido">
            <div className="feature-heading"><span className="icon-tile"><Icon name="YouTube" /></span><h2>Contenido</h2></div>
            <p>Artículos y vídeos para compartir aprendizajes, decisiones y experiencias.</p>
            <Link className="feature-link" href="/contenido">Explorar contenido</Link>
          </article>
          <article className="feature-card panel tone-orange" id="comunidad">
            <div className="feature-heading"><span className="icon-tile"><Icon name="people" /></span><h2>Comunidad</h2></div>
            <p>{community.summary}</p>
            <Link className="feature-link" href="/comunidad">Conocer más</Link>
          </article>
        </section>

        <div className="editorial-grid">
          <figure className="quote-card">
            <Image src={quoteImage} alt="Sertxito: La tecnología es más potente cuando mejora la vida de las personas." sizes="(max-width: 760px) 100vw, 33vw" />
          </figure>
          <section className="updates-card panel" id="publicaciones" aria-labelledby="publications-title">
            <div className="panel-heading"><h2 id="publications-title">Últimas publicaciones</h2>{!latestPublications.length && <span className="panel-status">Sin publicaciones todavía</span>}</div>
            {latestPublications.length ? (
              <ul className="publication-list">{latestPublications.map((publication) => (
                <li key={publication.href}>
                  <Link className="publication-row" href={publication.href} target={publication.external ? "_blank" : undefined} rel={publication.external ? "noopener noreferrer" : undefined}>
                    <span className="publication-thumbnail"><Image src={publication.image} alt="" fill sizes="64px" unoptimized={publication.external} /></span>
                    <div className="publication-copy"><h3>{publication.title}</h3><p>{publication.category}</p></div>
                    <time dateTime={publication.date}>{new Date(publication.date).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}</time>
                  </Link>
                </li>
              ))}</ul>
            ) : (
              <div className="empty-state"><span className="empty-icon"><Icon name="edit" /></span><h3>Las próximas ideas irán aquí.</h3><p>Artículos y vídeos sobre tecnología, decisiones y experiencias.</p><details><summary>Contenido pendiente</summary><p className="placeholder">{placeholders.resource}</p></details></div>
            )}
          </section>
          <section className="updates-card panel" id="eventos" aria-labelledby="events-title">
            <div className="panel-heading"><h2 id="events-title">Próximos eventos</h2><a href={profile.contactUrl} target="_blank" rel="noopener noreferrer">Proponer un encuentro</a></div>
            {upcomingEvents.length ? (
              <ul className="event-list">{upcomingEvents.map((event) => <li key={`${event.date ?? event.dateLabel}-${event.title}`} data-theme={event.theme}>{event.date ? <time className="event-date" dateTime={event.date}><span>{new Date(event.date).toLocaleDateString("es-ES", { month: "short", timeZone: "UTC" })}</span><strong>{new Date(event.date).getUTCDate()}</strong></time> : <span className="event-date event-date-upcoming"><strong>{event.dateLabel}</strong></span>}<div><h3><a href={event.href} target="_blank" rel="noopener noreferrer">{event.title}<span className="sr-only"> (nueva pestaña)</span></a></h3><p>{event.description}</p>{event.dateDetails && <p>{event.dateDetails}</p>}</div></li>)}</ul>
            ) : (
              <div className="empty-state"><span className="empty-icon"><Icon name="calendar" /></span><h3>Sin fechas anunciadas.</h3><p>Sesiones, encuentros y colaboraciones. Aquí aparecerán las próximas citas confirmadas.</p><a className="feature-link" href={profile.contactUrl} target="_blank" rel="noopener noreferrer">Hablemos</a></div>
            )}
          </section>
        </div>

        <section className="interest-strip" aria-labelledby="interest-title">
          <h2 id="interest-title">Las cosas que me mueven</h2>
          <ul>{interests.map((interest) => <li key={interest.name}><Icon name={interest.icon} /><span>{interest.name}</span></li>)}</ul>
          <p className="interest-note" aria-hidden="true">IDEAS<br />PROYECTOS<br />COMUNIDAD<br />IMPACTO REAL<span className="handline" /></p>
        </section>

      </main>

      <SiteFooter home />
    </>
  );
}
