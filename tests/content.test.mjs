import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { channels, community, impactMetrics, navigation, placeholders, profile, projects, publications, speakerCommunities, talks, upcomingEvents, videoPlaylists } from "../lib/content.ts";
import { readPublication } from "../lib/publications.ts";
import { getArticleResourceKind } from "../lib/publication-links.ts";

const contentSource = readFileSync(new URL("../lib/content.ts", import.meta.url), "utf8");
const page = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
const chrome = readFileSync(new URL("../app/site-chrome.tsx", import.meta.url), "utf8");
const notFound = readFileSync(new URL("../app/not-found.tsx", import.meta.url), "utf8");
const about = readFileSync(new URL("../app/(secciones)/sobre-mi/page.tsx", import.meta.url), "utf8");
const sections = Object.fromEntries(["sesiones", "proyectos", "contenido", "comunidad"].map((name) => [
  name, readFileSync(new URL(`../app/(secciones)/${name}/page.tsx`, import.meta.url), "utf8"),
]));

test("la identidad de marca se comparte entre portada y publicaciones", () => {
  const brand = readFileSync(new URL("../app/brand.tsx", import.meta.url), "utf8");
  const publicationsLayout = readFileSync(new URL("../app/articulos/layout.tsx", import.meta.url), "utf8");
  const mark = readFileSync(new URL("../public/images/sertxito-mark.svg", import.meta.url), "utf8");
  const icon = readFileSync(new URL("../app/icon.svg", import.meta.url), "utf8");
  assert.equal((chrome.match(/<Brand \/>/g) ?? []).length, 2);
  for (const component of ["SiteHeader", "SiteFooter"]) {
    assert.ok(page.includes(`<${component} home />`));
    assert.ok(publicationsLayout.includes(`<${component} />`));
  }
  assert.match(brand, /\/images\/sertxito-mark\.svg/);
  assert.doesNotMatch(brand, /Build|Learn|Share|brand-tagline/);
  assert.doesNotMatch(page, /BUILD\(\)|LEARN\(\)|SHARE\(\)|REPEAT\(\)|Build\. Learn|Mentoring|Arquitectura cloud/);
  assert.doesNotMatch(page, /Crear\. Aprender|CREAR\(\)|className="manifesto"|OPORTUNIDADES/);
  assert.match(page, /className="hero-hashtag">#NosPaganPorPensar/);
  assert.match(chrome, /className="footer-motto">#NosPaganPorPensar/);
  for (const svg of [mark, icon]) {
    assert.match(svg, /#007BFF/);
    assert.match(svg, /#963BFF/);
    assert.doesNotMatch(svg, /<script|https?:\/\/(?!www\.w3\.org)/);
  }
});

test("la tipografía de portada aumenta al 150 % sin zoom ni escalado visual", () => {
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  const fontSize = (selector) => {
    const rule = css.slice(css.indexOf(`\n${selector} {`)).split("}")[0];
    return Number(rule.match(/font-size: ([\d.]+)rem/)[1]) * 16;
  };
  assert.equal(fontSize(".hero-description"), 12 * 1.5);
  assert.equal(fontSize(".feature-card > p"), 11 * 1.5);
  assert.equal(fontSize("nav a"), 11 * 1.5);
  assert.equal(fontSize(".publication-list h3, .event-list h3"), 11 * 1.5);
  assert.doesNotMatch(css, /\bzoom\s*:|transform:\s*scale\(/);
});

test("los placeholders originales se conservan como referencia y solo se muestran los pendientes", () => {
  const values = [...Object.values(placeholders), ...channels.map((channel) => channel.placeholder)];
  assert.equal(values.length, 11);
  assert.equal(new Set(values).size, 11);
  for (const value of values) assert.ok(contentSource.includes(value), value);
  assert.ok(!page.includes("placeholders.portrait"));
  assert.ok(page.includes("placeholders.resource"));
  for (const key of ["biography", "project", "contact"]) assert.ok(!page.includes(`placeholders.${key}`), key);
  assert.ok(!page.includes("{channel.placeholder}"));
});

test("la navegación apunta a la composición nueva, sin secciones antiguas duplicadas", () => {
  assert.deepEqual(navigation.map(({ id }) => id), ["sobre-mi", "sesiones", "proyectos", "contenido", "comunidad"]);
  const mainNavigation = readFileSync(new URL("../app/main-navigation.tsx", import.meta.url), "utf8");
  assert.ok(mainNavigation.includes('href={`/${id}`}'));
  assert.ok(mainNavigation.includes('aria-current={pathname === `/${id}` ? "page" : undefined}'));
  assert.doesNotMatch(page, /charlas?/i);
  assert.doesNotMatch(JSON.stringify({ navigation, impactMetrics }), /charlas?/i);
  for (const { id } of navigation) assert.ok(page.includes(`id="${id}"`), id);
  assert.doesNotMatch(page, /id="contacto"|href="#contacto"|contact-details|pending-channels|Contacto y redes/);
  assert.match(page, /href=\{profile\.contactUrl\} target="_blank" rel="noopener noreferrer"/);
  assert.ok(page.includes('href="#principal"'));
  assert.ok(page.includes('id="principal"'));
  assert.match(chrome, /<StickyHeader home=\{home\}>/);
  assert.doesNotMatch(page, /<section[^>]*id="inicio"/);
  assert.doesNotMatch(page, /id="(?:enfoque|portfolio|recursos)"|className="section /);
  assert.match(page, /<h2>Contenido/);
  for (const name of Object.keys(sections)) assert.ok(page.includes(`href="/${name}"`));
  assert.match(sections.contenido, /href="\/articulos">Ver todos/);
  assert.match(sections.contenido, /Vídeos en YouTube/);
  assert.match(sections.contenido, /videoSections\.map/);
  assert.doesNotMatch(sections.contenido, /videoPlaylists\.map/);
  assert.match(sections.contenido, /SertxitoLab\.png/);
  assert.match(sections.contenido, /iaiaYo\.png/);
  assert.match(sections.contenido, /talks\.jpg/);
  assert.doesNotMatch(sections.contenido, /Los cinco últimos|Mi canal personal/);
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.content-showcase \.carousel-track > li \{ flex-basis: calc\(\(100% - 36px\) \/ 3\); \}/);
  assert.match(css, /\.content-collection:not\(\.content-showcase\) \.content-carousel \{ max-width: none; \}/);
  assert.match(css, /\.content-collection:not\(\.content-showcase\) \.carousel-track > li \{ flex-basis: calc\(\(100% - 54px\) \/ 4\); \}/);
  assert.match(css, /@media \(max-width: 1000px\) \{\s+\.carousel-track > li \{ flex-basis: calc\(\(100% - 18px\) \/ 2\); \}\s+\.content-collection:not\(\.content-showcase\) \.carousel-track > li \{ flex-basis: calc\(\(100% - 18px\) \/ 2\); \}/);
  assert.match(css, /@media \(max-width: 760px\) \{\s+\.carousel-track > li \{ flex-basis: 85%; \}\s+\.content-collection:not\(\.content-showcase\) \.carousel-track > li \{ flex-basis: 85%; \}/);
  assert.doesNotMatch(page.match(/<section className="feature-grid"[\s\S]*?<\/section>/)?.[0] ?? "", /<details|<summary/);
});

test("la página 404 ofrece orientación y destinos reales en español", () => {
  assert.match(notFound, /Parece que esta página se ha ido de exploración/);
  assert.match(notFound, /No la hemos encontrado/);
  assert.match(notFound, /href="\/"/);
  for (const path of ["/contenido", "/sesiones", "/comunidad"]) {
    assert.ok(notFound.includes(`href="${path}"`), path);
  }
  assert.match(notFound, /404-exploration\.png/);
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(notFound, /title: "Página no encontrada \(404\) · Sertxito"/);
  assert.match(css, /\.not-found-explore a span \{ font-size: max\(1\.1cqw, \.8125rem\); \}/);
  assert.match(notFound, /width=\{1152\}\s+height=\{768\}/);
  assert.doesNotMatch(css, /\.not-found-artwork \{[^}]*object-fit: cover/);
  assert.match(css, /\.not-found-stage \{[^}]*aspect-ratio: 3 \/ 2; container-type: inline-size; \}/);
  assert.match(css, /\.not-found-artwork \{[^}]*object-fit: contain; \}/);
  assert.match(css, /@media \(min-width: 1100px\) \{\s+\.not-found-stage \{ display: block; width: 100%;/);
  assert.doesNotMatch(css, /@media \(min-width: 1100px\) and \(min-height:/);
});

test("la portada conserva los cinco indicadores y las cifras de la referencia del usuario", () => {
  assert.match(page, /className="hero-portrait-area"/);
  assert.match(page, /src=\{portrait\}/);
  assert.doesNotMatch(page, /Sobre mí y mi enfoque|portrait-placeholder|about-details/);
  assert.match(page, /className="hero-biography" id="sobre-mi"/);
  assert.deepEqual(impactMetrics.map(({ value, label }) => [value, label]), [
    ["+10", "Años de experiencia"],
    ["+75", "Sesiones impartidas"],
    ["+2,3k", "Seguidores"],
    ["+60", "Sesiones organizadas"],
    ["+15", "Eventos al año"],
    ["∞", "Ganas de seguir aprendiendo"],
  ]);
  assert.match(page, /impactMetrics\.map/);
  assert.doesNotMatch(page, /Canales por confirmar|Principios de trabajo|Foco tecnológico/);
  assert.equal((page.match(/className="feature-card panel /g) ?? []).length, 4);
});

test("la portada muestra las cinco publicaciones recientes sin contador y alinea las secciones", () => {
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(page, /latestPublications\.map/);
  assert.match(page, /Pódcast · Tech Riders Talks/);
  assert.match(page, /publications\.map/);
  assert.doesNotMatch(page, /publications\.length.*\$\{publications\.length\} publicaciones/);
  assert.match(page, /Sin publicaciones todavía/);
  assert.match(page, /className="updates-card panel" id="eventos"/);
  assert.match(css, /\.feature-grid \{[^}]*margin: 13px 0 28px;/);
  assert.match(css, /\.editorial-grid \{[^}]*margin-bottom: 28px;/);
  assert.match(css, /@media \(min-width: 481px\) \{\s+\.editorial-grid > \.updates-card \{ display: flex; flex-direction: column; \}\s+\.editorial-grid \.publication-list, \.editorial-grid \.event-list \{ display: grid; flex: 1; grid-auto-rows: 1fr; \}/);
  assert.match(css, /\.quote-card \{ grid-column: 1 \/ -1; aspect-ratio: 16 \/ 9; align-self: stretch; position: relative; \}/);
  assert.match(css, /\.quote-card img \{ position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 35%; \}/);
});

test("las publicaciones verificadas tienen portadas locales y están ordenadas por fecha", () => {
  assert.ok(publications.length >= 5);
  assert.equal(new Set(publications.map(({ slug }) => slug)).size, publications.length);
  assert.deepEqual(publications.map(({ date }) => date), publications.map(({ date }) => date).toSorted().reverse());
  assert.deepEqual(publications.find(({ slug }) => slug === "boost-design"), {
    slug: "boost-design",
    title: "BoostDesign: del requisito funcional a una experiencia que alguien quiera usar",
    description: "BoostDesign conecta requisitos, UX, design systems y accesibilidad para crear experiencias coherentes y preparadas para evolucionar.",
    category: "GitHub Copilot · UX/UI · Accesibilidad",
    date: "2026-12-13",
    image: "/images/publications/boost-design.png",
  });
  assert.deepEqual(publications.find(({ slug }) => slug === "boost-cloud"), {
    slug: "boost-cloud",
    title: "Boost Cloud: arquitectura cloud con criterio, no por catálogo",
    description: "Boost Cloud combina conocimiento cloud actualizado y contexto de proyecto para analizar arquitectura, seguridad, resiliencia, costes, operación e IaC en Azure y AWS.",
    category: "Cloud · Azure · AWS · GitHub Copilot",
    date: "2026-12-09",
    image: "/images/publications/boost-cloud.png",
  });
  assert.deepEqual(publications.find(({ slug }) => slug === "boost-backend"), {
    slug: "boost-backend",
    title: "¡No hay front sin back! Boost Backend: especialistas para arrancar, revisar y evolucionar nuestros backends",
    description: "Boost Backend reúne especialistas y capacidades para arrancar, revisar y evolucionar backends con decisiones basadas en evidencias.",
    category: "GitHub Copilot · Backend · IA",
    date: "2026-12-05",
    image: "/images/publications/boost-backend.png",
  });
  assert.deepEqual(publications.find(({ slug }) => slug === "boost-frontend"), {
    slug: "boost-frontend",
    title: "Boost Frontend: un equipo de especialistas frontend dentro de GitHub Copilot",
    description: "Boost Frontend reúne agentes, skills, prompts e instrucciones reutilizables para acelerar el desarrollo frontend con GitHub Copilot.",
    category: "GitHub Copilot · Frontend · IA",
    date: "2026-11-28",
    image: "/images/publications/boost-frontend.png",
  });
  assert.deepEqual(publications.find(({ slug }) => slug === "architect-forensics-expert"), {
    slug: "architect-forensics-expert",
    title: "Antes de modernizar, toca entender",
    description: "Architect Forensics Expert ayuda a reconstruir sistemas heredados, conectar evidencias y tomar decisiones de evolución con contexto.",
    category: "GitHub Copilot · Arquitectura · Sistemas heredados",
    date: "2026-11-10",
    image: "/images/publications/boost-architect-forensics-expert.png",
  });
  for (const publication of publications) {
    assert.match(publication.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    if (publication.sourceUrl) {
      const url = new URL(publication.sourceUrl);
      assert.equal(url.protocol, "https:");
    }
    assert.match(publication.image, /^\/images\/publications\/[\w-]+\.png$/);
    const cover = readFileSync(new URL(`../public${publication.image}`, import.meta.url));
    assert.deepEqual([...cover.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
    assert.ok(cover.readUInt32BE(16) > 0);
    assert.ok(cover.readUInt32BE(20) > 0);
  }
  assert.match(page, /<Image src=\{publication\.image\} alt="" fill sizes="64px"/);
  assert.match(page, /<Link className="publication-row" href=\{publication\.href\}/);
  assert.doesNotMatch(page, /abrir en LinkedIn/);
});

test("los artículos contienen texto completo en Markdown e imágenes interiores locales", async () => {
  let imageCount = 0;
  for (const publication of publications) {
    const markdown = await readPublication(publication);
    assert.ok(markdown.length > 1000, publication.slug);
    assert.doesNotMatch(markdown, /Recomendado por LinkedIn|<script|<iframe|media\.licdn\.com/);
    assert.match(markdown, /^#{2,3} /m);
    for (const [, image] of markdown.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) {
      assert.match(image, /^\/images\/publications\/[\w-]+\.(?:png|jpg|webp)$/);
      assert.ok(readFileSync(new URL(`../public${image}`, import.meta.url)).length > 0);
      imageCount++;
    }
  }
  assert.ok(imageCount >= 9);
  const mvpPublication = publications.find(({ slug }) => slug === "microsoft-mvp-el-regalo-fue-el-camino");
  assert.ok(mvpPublication);
  assert.equal(mvpPublication.title, "Microsoft MVP: la ilusión de conseguirlo, la suerte de haber compartido el camino");
  const mvpArticle = await readPublication(mvpPublication);
  assert.doesNotMatch(mvpArticle, /^# Un año nuevo/m);
  assert.match(mvpArticle, /## Aprender a disfrutar de la comunidad/);
  assert.match(mvpArticle, /## ¿Y ahora qué\?/);
  assert.match(mvpArticle, /#NosPaganPorPensar 🧠/);
  assert.match(mvpArticle, /Cuanto más compartía, más recibía\.\s+!\[[^\]]+\]\(\/images\/publications\/microsoft-mvp-comunidad\.png\)\s+Nada de esto habría sido igual/);
  assert.match(mvpArticle, /¡Tengo muchas ganas de conocerte!\s+!\[[^\]]+\]\(\/images\/publications\/microsoft-mvp-lo-que-viene\.png\)\s+## ¿Y ahora qué\?/);
  assert.equal((mvpArticle.match(/😂/g) ?? []).length, 1);
  assert.match(mvpArticle, /NDA, que tampoco es cuestión de estrenar el MVP y perderlo antes de terminar enero\. 😂/);
  for (const name of ["Javier Menendez Pallo", "Rodrigo Ezequiel", "David Lorenzo", "Mar Llambí", "Luis Fraile", "Lidia Fernández", "Laura Blanch", "Cristina González Herrero"]) {
    assert.ok(mvpArticle.includes(name), name);
  }
  for (const image of [mvpPublication.image, "/images/publications/microsoft-mvp-comunidad.png", "/images/publications/microsoft-mvp-lo-que-viene.png"]) {
    const png = readFileSync(new URL(`../public${image}`, import.meta.url));
    assert.equal(png.readUInt32BE(16), 1600);
    assert.equal(png.readUInt32BE(20), 800);
  }
  const boostDesignArticle = await readPublication(publications.find(({ slug }) => slug === "boost-design"));
  assert.match(boostDesignArticle, /npx boost-uxdesign/);
  assert.match(boostDesignArticle, /npx github:Sertxito\/boost_design-UX-with-Intent/);
  assert.match(boostDesignArticle, /boost-design-functional-ux\.png/);
  assert.match(boostDesignArticle, /boost-design-system\.png/);
  const boostCloudPublication = publications.find(({ slug }) => slug === "boost-cloud");
  assert.ok(boostCloudPublication);
  const boostCloudArticle = await readPublication(boostCloudPublication);
  assert.match(boostCloudArticle, /npx github:Sertxito\/boost_cloud/);
  assert.match(boostCloudArticle, /npx boost-cloud --check/);
  assert.match(boostCloudArticle, /boost-cloud-patrones\.png/);
  assert.match(boostCloudArticle, /boost-cloud-proyecto\.png/);
  assert.doesNotMatch(boostCloudArticle, /Se ha eliminado un vínculo potencialmente inseguro/);
  const boostBackendArticle = await readPublication(publications.find(({ slug }) => slug === "boost-backend"));
  assert.match(boostBackendArticle, /npx github:Sertxito\/boost_backend/);
  assert.match(boostBackendArticle, /npx boost-backend/);
  assert.match(boostBackendArticle, /\]\(\/articulos\/boost-frontend\)/);
  assert.match(boostBackendArticle, /boost-backend-proyectos\.png/);
  assert.match(boostBackendArticle, /boost-backend-evidencias\.png/);
  const boostFrontendArticle = await readPublication(publications.find(({ slug }) => slug === "boost-frontend"));
  assert.match(boostFrontendArticle, /npx github:Sertxito\/boost_frontend/);
  assert.match(boostFrontendArticle, /npx boost-frontend/);
  assert.match(boostFrontendArticle, /boost-frontend-recursos\.png/);
  assert.match(boostFrontendArticle, /boost-frontend-impulsa\.png/);
  const forensicsPublication = publications.find(({ slug }) => slug === "architect-forensics-expert");
  assert.ok(forensicsPublication);
  const forensicsArticle = await readPublication(forensicsPublication);
  assert.match(forensicsArticle, /npx boost-architect-forensics-expert/);
  assert.match(forensicsArticle, /github\.com\/Sertxito\/boost_architect-forensics-expert/);
  assert.match(forensicsArticle, /npmjs\.com\/package\/boost-architect-forensics-expert/);
  assert.doesNotMatch(forensicsArticle, /boost-architect-forensics-expert\.png/);
  assert.match(forensicsArticle, /architect-forensics-expert-flow\.png/);
  assert.match(forensicsArticle, /architect-forensics-expert-finding\.png/);
  assert.match(forensicsArticle, /architect-forensics-expert-evolution-paths\.png/);
  const articleCss = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(articleCss, /\.article-body img \{[^}]*width: 94%; max-width: 1200px/);
  assert.match(articleCss, /\.article-body-compact-images img \{[^}]*width: 75%; max-width: 900px/);
  await assert.rejects(readPublication({ ...publications[0], slug: "../secreto" }), /Slug de publicación no válido/);
  await assert.rejects(readPublication({ ...publications[0], slug: "no-existe" }), { code: "ENOENT" });
});

test("los enlaces a repositorios y paquetes conservan su icono tras las redirecciones de LinkedIn", () => {
  assert.equal(getArticleResourceKind("https://github.com/Sertxito/boost_frontend"), "github");
  assert.equal(getArticleResourceKind("https://www.linkedin.com/redir/redirect?url=https%3A%2F%2Fgithub%2Ecom%2FSertxito%2Fmcp-efficiency-engine"), "github");
  assert.equal(getArticleResourceKind("https://www.npmjs.com/package/boost-frontend"), "npm");
  assert.equal(getArticleResourceKind("https://www.linkedin.com/redir/redirect?url=https%3A%2F%2Fwww%2Enpmjs%2Ecom%2Fpackage%2Fmcp-efficiency-engine"), "npm");
  assert.equal(getArticleResourceKind("https://docs.github.com/copilot"), undefined);
});

test("la agenda ordena las fechas confirmadas y enlaza a inscripciones, webs oficiales y canales", () => {
  assert.deepEqual(upcomingEvents.map(({ date, dateLabel, href }) => [date ?? dateLabel, href]), [
    ["Próximamente", "https://www.youtube.com/@sertxito"],
    ["Próximamente", "https://www.youtube.com/@sertxito"],
    ["2026-12-26", "https://community.fabric.microsoft.com/group/FabricUserGroupESP"],
  ]);
  assert.deepEqual(upcomingEvents.map(({ theme }) => theme), ["youtube", "youtube", "speaker"]);
  assert.deepEqual(upcomingEvents[2], {
    title: "Del dato a la decisión: construyendo soluciones de Business Intelligence con Power BI Pro",
    description: "Fabric User Group ESP · En línea",
    dateDetails: "26 dic 2026 – 5 ene 2027",
    date: "2026-12-26",
    href: "https://community.fabric.microsoft.com/group/FabricUserGroupESP",
    theme: "speaker",
  });
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  for (const event of upcomingEvents) {
    if (event.date) {
      assert.match(event.date, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(Number.isFinite(Date.parse(event.date)));
    } else {
      assert.equal(event.dateLabel, "Próximamente");
    }
    assert.equal(new URL(event.href).protocol, "https:");
    assert.ok(css.includes(`li[data-theme="${event.theme}"]`));
  }
  assert.doesNotMatch(page, /Ver en mi Sessionize/);
  assert.match(page, /latestPublications\.map/);
  assert.match(page, /upcomingEvents\.map/);
  assert.match(page, /Sin publicaciones todavía/);
  assert.match(page, /Sin fechas anunciadas/);
  assert.match(page, /Próximos eventos/);
  assert.match(page, /Últimas publicaciones/);
  assert.doesNotMatch(page, /Últimos artículos/);
  assert.match(chrome, /<div className="header-actions"><SocialLinks \/><\/div>/);
});

test("la nueva sesión de agentes empresariales aparece primero", () => {
  const playlist = videoPlaylists.find(({ title }) => title === "Sesiones");
  assert.ok(playlist);
  assert.deepEqual(playlist.videos[0], {
    id: "g6mH-qWUZxE",
    title: "84- Integrando agentes en sistemas empresariales",
    publishedAt: "2026-11-27",
    announcedAt: "2026-12-02",
  });
});

test("los episodios recientes de Tech Riders Talks están ordenados por fecha", () => {
  const playlist = videoPlaylists.find(({ title }) => title === "Tech Riders Talks");
  assert.ok(playlist);
  assert.equal(playlist.id, "PLBLphAcWtA7A");
  const existingEpisodes = [
    {
      id: "xAmFVOZAJfw",
      title: "Las reglas no escritas del mundo laboral | A. Teobaldo.",
      publishedAt: "2026-12-07",
    },
    {
      id: "T9Ywov9oE14",
      title: "¿Qué buscan realmente en una entrevista Tech? | Alberto Cabedo",
      publishedAt: "2026-11-30",
    },
    {
      id: "4Qj4CZ4HvYo",
      title: "De Filología a Ciberseguridad: nunca es tarde para cambiar | Lidia Fernández",
      publishedAt: "2026-11-23",
    },
    {
      id: "2xpWeJyX-f4",
      title: "Ciberseguridad en la era de la IA: ¿estamos preparados? 🔐🤖 | Arturo Martos",
      publishedAt: "2026-11-16",
    },
    {
      id: "5J9JZKrNXyI",
      title: "Nueva temporada, nuevas voces y las mismas ganas de liarla | Tech Riders Talks",
      publishedAt: "2026-11-09",
    },
  ];
  assert.deepEqual(playlist.videos.filter(({ id }) => existingEpisodes.some((episode) => episode.id === id)), existingEpisodes);
  const dates = playlist.videos.flatMap(({ publishedAt }) => publishedAt ? [publishedAt] : []);
  assert.deepEqual(dates, dates.toSorted().reverse());
});

test("las redes recuperadas tienen destinos explícitos", () => {
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(chrome, /data-platform=\{channel\.name\}/);
  assert.match(css, /\.social-icon \{[^}]*width: 48px; height: 48px/);
  assert.match(css, /\.social-icon svg \{ width: 28px; height: 28px/);
  for (const { name } of channels) assert.ok(css.includes(`[data-platform="${name}"]`));
  assert.deepEqual(channels.map(({ name }) => name), ["LinkedIn", "GitHub", "YouTube", "Instagram", "TikTok", "X"]);
  assert.deepEqual(channels.filter(({ url }) => !url).map(({ name }) => name), []);
  assert.deepEqual(channels.filter(({ url }) => url).map(({ name, url }) => [name, url]), [
    ["LinkedIn", "https://www.linkedin.com/in/shierroc/"],
    ["GitHub", "https://github.com/Sertxito"],
    ["YouTube", "https://www.youtube.com/@sertxito"],
    ["Instagram", "https://www.instagram.com/sertxito/"],
    ["TikTok", "https://www.tiktok.com/@sertxito"],
    ["X", "https://x.com/Sertxito"],
  ]);
  assert.doesNotMatch(page, /href=["'](?:https?:|mailto:|javascript:|#["'])/);
  assert.equal((chrome.match(/<SocialLinks \/>/g) ?? []).length, 2);
  for (const { name } of channels) {
    assert.ok(chrome.includes(`${name}:`), `Falta icono de ${name}`);
  }
  assert.match(chrome, /aria-label=\{`\$\{channel\.name\}: enlace pendiente`\}/);
  assert.match(chrome, /href=\{channel\.url\} target="_blank" rel="noopener noreferrer"/);
});

test("la cabecera sigue visible y reserva su altura para los destinos de navegación", () => {
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  const header = readFileSync(new URL("../app/sticky-header.tsx", import.meta.url), "utf8");
  assert.match(css, /\.site-header \{ position: sticky; top: 0; z-index: 5;/);
  assert.match(css, /scroll-padding-top: calc\(var\(--header-height, 180px\) \+ 16px\)/);
  assert.match(header, /new ResizeObserver\(updateHeight\)/);
  assert.match(header, /observer\.disconnect\(\)/);
  assert.match(chrome, /href=\{`\$\{prefix\}#principal`\}/);
});

test("las páginas permanecen en el servidor, sin recursos ni scripts externos", () => {
  for (const file of readdirSync(new URL("../app", import.meta.url)).filter((name) => /\.(tsx|css)$/.test(name))) {
    const source = readFileSync(new URL(`../app/${file}`, import.meta.url), "utf8");
    assert.doesNotMatch(source, /next\/font\/google|<iframe\b/);
    if (!["video-playlist.tsx", "layout.tsx"].includes(file)) assert.doesNotMatch(source, /https?:\/\//);
    if (file === "video-playlist.tsx") assert.match(source, /youtubeThumbnailUrl\(video\.id\)/);
    if (!["animated-metric.tsx", "content-carousel.tsx", "sticky-header.tsx", "main-navigation.tsx"].includes(file)) assert.doesNotMatch(source, /["']use client["']/);
  }
  assert.match(layout, /<html lang="es">/);
  assert.match(layout, /canonical: "\/"|metadataBase/);
  assert.match(layout, /application\/ld\+json/);
});

test("el perfil recuperado aporta biografía, sesiones y repos públicos sin datos privados", () => {
  assert.equal(profile.sourceUrl, "https://sessionize.com/sertxito/");
  assert.equal(profile.contactUrl, channels.find(({ name }) => name === "LinkedIn").url);
  assert.match(profile.role, /Avanade/);
  assert.equal(profile.biography.length, 11);
  assert.equal(projects.length, 13);
  const forensics = projects.find(({ href }) => href === "https://github.com/Sertxito/boost_architect-forensics-expert");
  assert.ok(forensics);
  assert.equal(forensics.title, "Architect Forensics Expert");
  assert.equal(forensics.category, "Boost");
  assert.match(forensics.description, /npx boost-architect-forensics-expert/);
  assert.ok(projects.some(({ href }) => href.endsWith("/spec-kit-extension-rag-azure-builder")));
  assert.ok(projects.some(({ href }) => href.endsWith("/boost_RAG-Azure")));
  assert.ok(projects.some(({ title, href }) => title === "Microsoft Live: búsqueda de tutoriales" && href.endsWith("/microsoft-live")));
  assert.ok(projects.some(({ title, href }) => title === "Christmas Power Data Platform 2026: Science Activity Agent" && href.endsWith("/christmas-power-data-platform-2026")));
  assert.equal(new Set(projects.map(({ href }) => href)).size, projects.length);
  assert.equal(projects.filter(({ category }) => category === "Demo").length, 3);
  assert.ok(projects.every(({ category }) => !category.startsWith("Demo ")));
  assert.equal(talks.length, 11);
  assert.equal(new Set(talks.map(({ href }) => href)).size, talks.length);
  assert.equal(speakerCommunities.find(({ title }) => title === "SQL Server en Español")?.href, "https://www.youtube.com/@SQLServerEspanol");
  assert.equal(speakerCommunities.find(({ title }) => title === "Christmas Power Data Platform")?.href, "https://christmaspowerdataplatform.com/");
  assert.equal(speakerCommunities[0].title, "Fabric User Group ESP");
  assert.equal(speakerCommunities[0].href, "https://community.fabric.microsoft.com/group/FabricUserGroupESP");
  assert.equal(speakerCommunities[0].logo, "/images/fabric-user-group-esp.png");
  assert.match(sections.sesiones, /session-grid/);
  assert.match(sections.proyectos, /project-grid/);
  assert.doesNotMatch(page, /Todos los artículos/);
  for (const project of projects) {
    assert.ok(project.title && project.description && project.category);
    assert.ok(project.href.startsWith("https://github.com/Sertxito/"));
    assert.doesNotMatch(project.category, /Ejercicio|Fork|Perfil/);
    assert.doesNotMatch(project.href, /\/(?:skills-[^/]+|platform-tech-riders|awesome-copilot|spec-kit|Sertxito)$/);
    assert.doesNotMatch(project.href, /boost-dba$/);
  }
  for (const talk of talks) assert.ok(talk.href.startsWith("https://sessionize.com/s/sertxito/"));
  assert.equal(community.role, "Staff Lead");
  assert.equal(community.initiatives.length, 3);
  assert.deepEqual(community.support.map(({ title, href, logo, initiative, collaboration }) => [title, href, logo, initiative, collaboration]), [
    ["Banco de Alimentos de Madrid", "https://bamadrid.org/", "/images/banco-alimentos-madrid.png", "A través de Academyverso", "Colaboración"],
    ["Fundación Amigos de Monkole", "https://fundacionamigosdemonkole.org/", "/images/fundacion-amigos-monkole.png", "A través del Trofeo FP Tajamar-Monkole · Campeonato solidario de fútbol", "Participación solidaria"],
    ["Fundación Cienciaterapia", "https://cienciaterapia.org/", "/images/cienciaterapia.svg", "A través de Christmas Power Data Platform 2026", "Patrocinio personal"],
  ]);
  assert.match(community.support[0].description, /ayuda alimentaria/);
  assert.match(community.support[1].description, /atención sanitaria/);
  assert.match(community.support[2].description, /hospitales.*ingreso de niños y niñas.*respiro a sus familias/);
  assert.equal(community.support[2].context, "El 100 % del patrocinio se destina a la Fundación.");
  assert.equal(speakerCommunities.find(({ title }) => title === "Christmas Power Data Platform")?.logo, "/images/christmas-power-data-platform.jpg");
  assert.equal(speakerCommunities.find(({ title }) => title === "SQL Server en Español")?.logo, "/images/sql-server-espanol.jpg");
  assert.equal(community.initiatives[0].contribution, "35 sesiones en el último año");
  assert.match(community.summary, /conecta/);
  assert.match(community.leadership, /formación, eventos y nuevos formatos/);
  for (const initiative of community.initiatives) {
    assert.ok(initiative.title && initiative.contribution && initiative.description);
  }
  assert.deepEqual(community.initiatives.map(({ title }) => title), ["#FPTour", "Copilot Dev Days", "Tech Riders League"]);
  assert.deepEqual(community.initiatives.map(({ href }) => href), [
    "https://www.techriders.es/fp-tour",
    "https://githubcopilotdevdaysmadrid.techriders.es/",
    null,
  ]);
  assert.deepEqual(community.initiatives.map(({ contribution }) => contribution), [
    "35 sesiones en el último año",
    "De aprender sobre IA a construir con ella",
    "4 eventos · Hackathon final · 5 comunidades",
  ]);
  assert.match(community.initiatives[2].description, /cuatro jornadas y un hackathon final/);
  assert.match(community.origin, /No pertenece a Tajamar/);
  assert.match(community.philosophy, /sin promesas de empleo inmediato/);
  for (const key of ["leadership", "initiatives"]) {
    assert.ok(sections.comunidad.includes(`community.${key}`), key);
  }
  assert.match(sections.comunidad, /Mi aportación a la comunidad va mucho más allá de hacer sesiones/);
  assert.match(sections.comunidad, /tecnología, experiencia profesional y personas/);
  assert.match(page, /profile\.introduction\.map/);
  assert.doesNotMatch(page, /profile\.biography\.map/);
  assert.match(about, /profile\.biography\.slice\(0, 6\)\.map/);
  assert.match(about, /profile\.biography\.slice\(6\)\.map/);
  assert.equal(profile.introduction.length, 4);
  const heroActions = page.match(/<div className="hero-actions">([\s\S]*?)<\/div>/)?.[1];
  assert.equal((heroActions?.match(/<Link /g) ?? []).length, 1);
  assert.match(heroActions, /href="\/sobre-mi"/);
  assert.match(sections.proyectos, /projects\.map/);
  assert.match(sections.sesiones, /talks\.map/);
  assert.match(sections.comunidad, /Tech Riders/);
  assert.match(sections.comunidad, /src="\/images\/techriders-logo\.png"/);
  assert.match(sections.comunidad, /<h2 id="community-title"><a href=\{community\.links\[0\]\.href\} target="_blank" rel="noopener noreferrer"><Image className="community-logo"/);
  assert.doesNotMatch(sections.comunidad, /community\.(origin|activities|resources)|Origen y comunidad abierta|Formación y otras colaboraciones|Tech Riders en acción/);
  assert.doesNotMatch(sections.comunidad, /community\.(mission|philosophy)|community-manifesto/);
  assert.match(sections.comunidad, /community-page-heading/);
  assert.match(sections.comunidad, /Causas con las que colaboro/);
  assert.match(sections.comunidad, /community\.support\.map/);
  assert.match(sections.comunidad, /Donde me implico especialmente/);
  assert.match(sections.comunidad, /Copilot Dev Days/);
  assert.match(sections.comunidad, /Tech Riders League/);
  assert.match(sections.comunidad, /community-initiative-grid/);
  assert.match(sections.comunidad, /volunteering-programs/);
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.volunteering-programs \{[^}]*grid-template-columns:\s*minmax\(0,\s*\.6fr\)\s+minmax\(0,\s*\.4fr\);/);
  assert.match(css, /\.volunteering-programs \{[^}]*grid-auto-rows:\s*1fr;/);
  assert.match(css.match(/\.volunteering-program \{[^}]+\}/)?.[0] ?? "", /height:\s*100%/);
  assert.doesNotMatch(sections.contenido, /Mi canal personal: @sertxito/);
  const recovered = JSON.stringify({ profile, projects, talks, community, channels });
  assert.doesNotMatch(recovered, /gmail\.com|API_KEY|Bearer |conversaciones|certificaci[oó]n|1\.950|395|279/i);
});
