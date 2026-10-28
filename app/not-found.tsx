import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Página no encontrada (404) · Sertxito",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main className="not-found-page">
      <div className="not-found-stage">
        <section className="not-found-content" aria-labelledby="not-found-title">
          <p className="not-found-eyebrow">Error 404 · Ruta no encontrada</p>
          <h1 id="not-found-title">
            <span className="not-found-code">404</span>
            <span className="not-found-heading">Parece que esta página se ha ido de exploración.</span>
          </h1>
          <p className="not-found-description">
            No la hemos encontrado, pero seguro que hay algo mejor por aquí.
          </p>
          <Link className="button-primary not-found-home" href="/">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-7h6v7" />
            </svg>
            Volver al inicio
          </Link>
          <nav className="not-found-explore" aria-label="Rutas para seguir explorando">
            <p>Mientras tanto, puedes:</p>
            <ul>
              <li>
                <Link href="/contenido">
                  Explorar contenido
                  <span>Artículos y vídeos</span>
                </Link>
              </li>
              <li>
                <Link href="/sesiones">
                  Ver sesiones
                  <span>Sesiones, talleres y eventos</span>
                </Link>
              </li>
              <li>
                <Link href="/comunidad">
                  Conocer comunidades
                  <span>Encuentros y colaboración</span>
                </Link>
              </li>
            </ul>
          </nav>
        </section>
        <div className="not-found-shade" aria-hidden="true" />
        <Image
          className="not-found-artwork"
          src="/images/404-exploration.png"
          alt=""
          width={1152}
          height={768}
          priority
          sizes="(min-width: 1100px) 100vw, (min-width: 760px) 760px, 100vw"
        />
      </div>
    </main>
  );
}
