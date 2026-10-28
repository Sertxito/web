import type { Metadata } from "next";
import Image from "next/image";
import { community, speakerCommunities, volunteeringPrograms } from "@/lib/content";

export const metadata: Metadata = {
  title: "Comunidad · Sertxito",
  description: "Tech Riders y mi labor como Staff Lead: formación, mentoría y organización de #FPTour, Copilot Dev Days y Tech Riders League.",
};

export default function CommunityPage() {
  return (
    <main id="lectura" tabIndex={-1}>
      <header className="archive-heading community-page-heading">
        <p className="article-eyebrow">Tecnología, personas y oportunidades para crecer</p>
        <h1>Comunidad<span>.</span></h1>
        <p>Mi aportación a la comunidad va mucho más allá de hacer sesiones. Comparto conocimiento en eventos y formaciones, participo en mentoring, creo y organizo iniciativas, colaboro con otras comunidades y ayudo a conectar talento, empresas y oportunidades.</p>
        <p>Dentro y fuera de Avanade intento aportar desde lo que mejor conozco: <strong>tecnología, experiencia profesional y personas</strong>. Desde acompañar a quienes están empezando hasta compartir escenario con otros profesionales, crear nuevos espacios de aprendizaje o acercar experiencias reales a las aulas.</p>
        <p>Al final, para mí la comunidad va precisamente de eso: <strong>aprender, compartir y crear oportunidades para que otros también puedan crecer</strong>.</p>
      </header>
      <section className="tech-community panel" aria-labelledby="community-title">
        <header className="community-heading">
          <div><p className="community-eyebrow">Mi casa en la comunidad</p><h2 id="community-title"><Image className="community-logo" src="/images/techriders-logo.png" alt="Tech Riders" width={1024} height={550} sizes="280px" /></h2></div>
          <a className="button-outline" href={community.links[0].href} target="_blank" rel="noopener noreferrer">Conoce Tech Riders</a>
        </header>
        <div className="community-involvement">
          <div className="community-contribution">
            <p className="community-eyebrow">Mi aportación · {community.role}</p>
            <h3>Convertir comunidad en oportunidades reales</h3>
            <p>{community.leadership}</p>
          </div>
          <section className="community-initiatives" aria-labelledby="community-initiatives-title">
            <h3 id="community-initiatives-title" className="community-eyebrow">Donde me implico especialmente</h3>
            <ul className="community-initiative-grid">
              {community.initiatives.map((initiative) => (
                <li key={initiative.title}>
                  <article className="community-initiative">
                    <h4>
                      {initiative.href ? (
                        <a href={initiative.href} target="_blank" rel="noopener noreferrer">{initiative.title}</a>
                      ) : initiative.title}
                    </h4>
                    <p className="community-initiative-contribution">{initiative.contribution}</p>
                    <p>{initiative.description}</p>
                  </article>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </section>
      <section className="speaker-events panel" id="comunidades" aria-labelledby="speaker-communities-title">
        <div className="panel-heading"><h2 id="speaker-communities-title">Comunidades y encuentros donde comparto</h2></div>
        <p className="community-mission">Además de mi actividad en Tech Riders, comparto experiencias como ponente en comunidades y encuentros tecnológicos. Son espacios para acercar aprendizajes prácticos, conocer otras perspectivas y seguir creando conexiones en el sector.</p>
        <ul>{speakerCommunities.map((item) => (
          <li key={item.title}>
            <a className="community-partner" href={item.href} target="_blank" rel="noopener noreferrer">
              {item.logo && <span className="community-partner-logo"><Image src={item.logo} alt="" width={320} height={140} unoptimized /></span>}
              <h3>{item.title}</h3>
            </a>
          </li>
        ))}</ul>
      </section>
      <section className="tech-community panel" aria-labelledby="volunteering-title">
        <header className="community-heading">
          <div><p className="community-eyebrow">Voluntariado y orientación</p><h2 id="volunteering-title"><a className="volunteering-brand" href="https://fundacionjaes.org/" target="_blank" rel="noopener noreferrer"><Image src="/images/junior-achievement.png" alt="Junior Achievement España" width={228} height={67} unoptimized /></a></h2></div>
          <a className="button-outline" href="https://fundacionjaes.org/" target="_blank" rel="noopener noreferrer">Conoce Junior Achievement</a>
        </header>
        <p className="community-intro">{community.volunteering}</p>
        <ul className="volunteering-programs">{volunteeringPrograms.map((program) => (
          <li key={program.title}>
            <a className="volunteering-program" href={program.href} target="_blank" rel="noopener noreferrer">
              <p className="community-eyebrow">{program.focus}</p>
              <h3>{program.title}</h3>
              <p className="program-audience">{program.audience}</p>
              <p>{program.description}</p>
              {"note" in program && <p className="program-note">{program.note}</p>}
              <span className="feature-link">Conocer el programa</span>
            </a>
          </li>
        ))}</ul>
      </section>
    </main>
  );
}
