import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import portrait from "../../../public/images/Guayekano.png";
import { credentials, profile } from "@/lib/content";

export const metadata: Metadata = {
  title: "Sobre mí · Sertxito",
  description: "Soy Guayekano, mitad guadarrameño y mitad vallecano. Tecnología, comunidad y personas que se cruzan en el camino. Nos vemos en los bares.",
  alternates: { canonical: "/sobre-mi" },
};

export default function AboutPage() {
  return (
    <main className="about-page" id="lectura" tabIndex={-1}>
      <header className="archive-heading">
        <p className="article-eyebrow">La persona detrás del código</p>
        <h1>Sobre mí<span>.</span></h1>
      </header>
      <section className="about-story" aria-label="Historia personal">
        <div className="about-story-intro">
          <figure className="about-portrait">
            <Image src={portrait} alt="Ilustración de amigos entre la montaña de Guadarrama y Vallecas, con viajes, festivales, tecnología y comunidad." sizes="(max-width: 760px) min(80vw, 288px), (max-width: 1200px) 32vw, 368px" />
          </figure>
          <div className="about-story-copy">
            {profile.biography.slice(0, 6).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </div>
        <div className="about-story-copy about-story-continuation">
          {profile.biography.slice(6).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <Link className="feature-link" href="/comunidad">La parte que se vive en comunidad</Link>
        </div>
      </section>
      <section className="credentials-section" aria-labelledby="credentials-title">
        <header className="community-heading">
          <h2 id="credentials-title">Aprender también deja chapitas</h2>
          <a className="button-outline" href={credentials.transcriptUrl} target="_blank" rel="noopener noreferrer">Ver mi expediente en Microsoft Learn</a>
        </header>
        <p className="credentials-slogan">No cuentan toda la historia, pero sí una parte del camino.</p>
        <ul className="archive-grid certification-grid">{credentials.certifications.map((certification) => (
          <li key={certification.title}>
            <a className="certification-card panel" href={certification.href} target="_blank" rel="noopener noreferrer">
              <Image src={certification.image} alt="" width={100} height={100} unoptimized />
              <div><p className="community-eyebrow">{certification.issuer}</p><h3 className={certification.title === "Azure AI Cloud Developer Associate" || certification.title === "SQL AI Developer Associate" ? "certification-title-compact" : undefined}>{certification.title}</h3><span className="feature-link">Sobre esta certificación</span></div>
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
