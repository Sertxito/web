import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { credentials, profile } from "@/lib/content";

export const metadata: Metadata = {
  title: "Sobre mí · Sertxito",
  description: "Sergio Hierro, Sertxito: desarrollo, arquitectura, comunidad y aprendizajes. Conoce mi trayectoria y mis certificaciones Microsoft.",
};

export default function AboutPage() {
  return (
    <main className="about-page" id="lectura" tabIndex={-1}>
      <header className="archive-heading">
        <p className="article-eyebrow">Detrás del código, una persona</p>
        <h1>Sobre mí<span>.</span></h1>
        <p>Soy Sergio Hierro, aunque seguramente me conoces como Sertxito.</p>
      </header>
      <section className="about-story panel" aria-labelledby="about-story-title">
        <h2 id="about-story-title">Construir, compartir y seguir aprendiendo</h2>
        <p className="community-eyebrow">{profile.role} · {profile.location}</p>
        {profile.biography.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        <Link className="feature-link" href="/comunidad">La parte que se vive en comunidad</Link>
      </section>
      <section className="credentials-section" aria-labelledby="credentials-title">
        <header className="community-heading">
          <div><p className="community-eyebrow">También hay unas cuantas chapitas</p><h2 id="credentials-title">Aprender también deja insignias</h2></div>
          <a className="button-outline" href={credentials.transcriptUrl} target="_blank" rel="noopener noreferrer">Ver mi expediente en Microsoft Learn</a>
        </header>
        <p className="credentials-slogan">No cuentan toda la historia,<br />pero sí una parte del camino.</p>
        <ul className="archive-grid certification-grid">{credentials.certifications.map((certification) => (
          <li key={certification.title}>
            <a className="certification-card panel" href={certification.href} target="_blank" rel="noopener noreferrer">
              <Image src={certification.image} alt="" width={100} height={100} unoptimized />
              <div><p className="community-eyebrow">Microsoft Certified</p><h3>{certification.title}</h3><span className="feature-link">Sobre esta certificación</span></div>
            </a>
          </li>
        ))}
          <li>
            <a className="certification-card panel" href="https://learn.microsoft.com/es-es/credentials/certifications/azure-iot-developer-specialty/" target="_blank" rel="noopener noreferrer">
              <Image src="/images/microsoft-specialty.svg" alt="" width={100} height={100} unoptimized />
              <div><p className="credential-status">Histórica</p><h3>{credentials.historical}</h3><span className="feature-link">Sobre esta certificación</span></div>
            </a>
          </li>
        </ul>
        <div className="credential-history">
          <h3>Desarrollo y fundamentos profesionales</h3>
          <p>Credenciales obtenidas en itinerarios anteriores de Microsoft, sin fecha de caducidad en mi expediente.</p>
          <ul className="archive-grid certification-grid">{credentials.earlier.map(({ title, image }) => (
            <li key={title}>
              <div className="certification-card panel">
                <Image src={image} alt="" width={100} height={100} unoptimized />
                <div><p className="community-eyebrow">Microsoft · Desarrollo</p><h3>{title}</h3></div>
              </div>
            </li>
          ))}</ul>
        </div>
        <section className="credential-history" aria-labelledby="additional-credentials-title">
          <h3 id="additional-credentials-title">Más allá de Microsoft</h3>
          <p>Formación y credenciales en liderazgo, software sostenible, Smart Cities y formas de trabajar.</p>
          <ul className="archive-grid certification-grid">{credentials.additional.map((credential) => (
            <li key={credential.title}>
              {"href" in credential ? (
                <a className="certification-card panel" href={credential.href} target="_blank" rel="noopener noreferrer">
                  <Image src={credential.image} alt="" width={100} height={100} unoptimized />
                  <div><p className="community-eyebrow">{credential.issuer}</p><h3>{credential.title}</h3><span className="feature-link">{credential.label}</span></div>
                </a>
              ) : (
                <div className="certification-card panel">
                  <Image src={credential.image} alt="" width={100} height={100} unoptimized />
                  <div><p className="community-eyebrow">Certificación</p><h3>{credential.title}</h3></div>
                </div>
              )}
            </li>
          ))}</ul>
        </section>
      </section>
    </main>
  );
}
