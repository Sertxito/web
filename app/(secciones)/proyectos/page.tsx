import type { Metadata } from "next";
import { projects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Proyectos · Sertxito",
  description: "Proyectos, herramientas y repositorios de Sergio Hierro: arquitectura e implementación como evidencia.",
  alternates: { canonical: "/proyectos" },
};

export default function ProjectsPage() {
  return (
    <main id="lectura" tabIndex={-1}>
      <header className="archive-heading">
        <p className="article-eyebrow">De las decisiones a la implementación</p>
        <h1>Proyectos<span>.</span></h1>
        <p>Herramientas y repositorios donde las ideas se convierten en soluciones. Código y documentación para entender cómo están construidas.</p>
        <p>{projects.length} repositorios públicos de herramientas y demos propias.</p>
      </header>
      <ul className="archive-grid section-cards project-grid">{projects.map((project) => (
        <li className="panel" key={project.href}><p className="article-eyebrow">{project.category}</p><h2>{project.title}</h2><p>{project.description}</p><a className="feature-link" href={project.href} target="_blank" rel="noopener noreferrer">Explorar repositorio</a></li>
      ))}</ul>
    </main>
  );
}
