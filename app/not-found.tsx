import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found shell">
      <p className="eyebrow">Sertxito / 404</p>
      <h1>Por aquí todavía<br /><span>no hay contenido.</span></h1>
      <p>La página que buscas no existe. El contenido confirmado se encuentra en el inicio.</p>
      <Link className="button-primary" href="/">Volver al inicio <span aria-hidden="true">↗</span></Link>
    </main>
  );
}
