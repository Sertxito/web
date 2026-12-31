import assert from "node:assert/strict";
import { test } from "node:test";
import { channels, community, credentials, speakerCommunities, impactMetrics, navigation, placeholders, profile, projects, publications, talks, upcomingEvents, videoPlaylists, volunteeringPrograms, youtubeThumbnailUrl, youtubeVideoUrl } from "../lib/content.ts";
import { readPublication } from "../lib/publications.ts";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

const base = new URL(process.env.TEST_URL ?? "http://127.0.0.1:3000");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(base.hostname), "Los tests HTTP solo permiten servidores locales.");

test("la página de producción entrega el contenido y las anclas en el HTML del servidor", async () => {
  const response = await fetch(base);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("x-powered-by"), null);
  const html = await response.text();
  assert.match(html, /<html lang="es"/);
  assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1);
  assert.match(html, /<header class="site-header shell" id="inicio">/);
  assert.equal([...html.matchAll(/id="inicio"/g)].length, 1);
  assert.doesNotMatch(html, /<section[^>]*id="inicio"/);
  for (const { id } of navigation) assert.ok(html.includes(`id="${id}"`), id);
  const pendingPlaceholders = publications.length ? [] : [placeholders.resource];
  for (const value of pendingPlaceholders) {
    assert.ok(html.includes(value), value);
  }
  for (const value of [placeholders.portrait, placeholders.biography, placeholders.project, placeholders.contact, ...channels.map(({ placeholder }) => placeholder)]) {
    assert.ok(!html.includes(value), `Dato ya completado: ${value}`);
  }
  const externalLinks = new Set([
    ...channels.map(({ url }) => url).filter(Boolean),
    profile.sourceUrl, profile.contactUrl,
    ...projects.map(({ href }) => href), ...talks.map(({ href }) => href),
    ...community.links.map(({ href }) => href),
    ...upcomingEvents.map(({ href }) => href),
    ...videoPlaylists.filter(({ title }) => title === "Tech Riders Talks" || title === "Sesiones").flatMap(({ id, videos }) =>
      videos.filter(({ publishedAt }) => publishedAt).map((video) => youtubeVideoUrl(video.id, id).replaceAll("&", "&amp;")),
    ),
  ]);
  for (const [, href] of html.matchAll(/<a\b[^>]*href="([^"]*)"/g)) {
    if (href.startsWith("#")) {
      assert.ok(html.includes(`id="${href.slice(1)}"`), href);
    } else {
      assert.ok(externalLinks.has(href) || ["/articulos", "/sobre-mi", "/sesiones", "/proyectos", "/contenido", "/comunidad"].includes(href) || publications.some(({ slug }) => `/articulos/${slug}` === href), `Enlace inesperado: ${href}`);
    }
  }
  assert.doesNotMatch(html, /<form\b|<iframe\b|https?:\/\/(?:fonts\.|www\.google-analytics)/);
});

test("una ruta desconocida devuelve 404 con una salida al inicio", async () => {
  const response = await fetch(new URL("/no-existe", base));
  assert.equal(response.status, 404);
  const html = await response.text();
  assert.ok(html.includes("Parece que esta página se ha ido de exploración."));
  assert.ok(html.includes("No la hemos encontrado, pero seguro que hay algo mejor por aquí."));
  assert.match(html, /href="\/"/);
  assert.match(html, /href="\/contenido"/);
  assert.match(html, /href="\/sesiones"/);
  assert.match(html, /href="\/comunidad"/);
  assert.match(html, /<html lang="es"/);
  const illustration = await fetch(new URL("/images/404-exploration.png", base));
  assert.equal(illustration.status, 200);
});

test("los recursos de Boost Cloud muestran los iconos y enlaces a GitHub y npm", async () => {
  const response = await fetch(new URL("/articulos/boost-cloud", base));
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<a href="https:\/\/github\.com\/Sertxito\/boost_cloud"[^>]*class="article-resource-link"><svg[^>]*class="article-resource-icon"/);
  assert.match(html, /<a href="https:\/\/www\.npmjs\.com\/package\/boost-cloud"[^>]*class="article-resource-link"><span class="article-resource-icon-npm" aria-hidden="true">npm<\/span>/);
});

test("el HTML contiene una sola composición, cinco indicadores e iconos sociales en cabecera y pie", async () => {
  const response = await fetch(base);
  assert.equal(response.status, 200);
  const html = await response.text();
  for (const { value, label } of impactMetrics) {
    assert.ok(html.includes(value === "∞" ? `<strong>${value}</strong>` : `<strong aria-label="${value}">${value}</strong>`), value);
    assert.ok(html.includes(label), label);
  }
  for (const id of ["publications-title", "events-title", "publicaciones", "eventos"]) {
    assert.equal([...html.matchAll(new RegExp(`id="${id}"`, "g"))].length, 1, id);
  }
  assert.ok(html.includes("Últimas publicaciones"));
  assert.doesNotMatch(html, /class="speaker-events panel"/);
  assert.doesNotMatch(html, /href="#inicio">Inicio<\/a>/);
  assert.ok(html.includes("Próximos eventos"));
  assert.equal([...html.matchAll(/class="publication-row"/g)].length, 5);
  assert.doesNotMatch(html, /\d+ publicaciones/);
  assert.doesNotMatch(html, /Sin publicaciones todavía/);
  assert.match(html, /id="contenido"/);
  for (const path of ["sesiones", "proyectos", "contenido", "comunidad"]) assert.ok(html.includes(`href="/${path}"`));
  assert.doesNotMatch(html.match(/<section class="feature-grid"[\s\S]*?<\/section>/)?.[0] ?? "", /<details|<summary/);
  assert.doesNotMatch(html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? "", /href="#contacto"/);
  assert.ok(!html.includes("Sin fechas anunciadas."));
  assert.doesNotMatch(html, /charlas?/i);
  for (const event of upcomingEvents) {
    assert.ok(html.includes(event.title));
    assert.ok(html.includes(event.description));
    if (event.dateDetails) assert.ok(html.includes(`<p>${event.description}</p><p>${event.dateDetails}</p>`));
    if (event.date) assert.ok(html.includes(`dateTime="${event.date}"`));
    else assert.ok(html.includes(`<span class="event-date event-date-upcoming"><strong>${event.dateLabel}</strong></span>`));
    assert.ok(html.includes(`href="${event.href}"`));
    assert.ok(html.includes(`data-theme="${event.theme}"`));
  }
  const agenda = html.match(/<ul class="event-list">([\s\S]*?)<\/ul>/)?.[1];
  assert.ok(agenda);
  assert.equal([...agenda.matchAll(/<li\b/g)].length, upcomingEvents.length);
  assert.equal([...agenda.matchAll(/<a\b/g)].length, upcomingEvents.length);
  assert.equal([...agenda.matchAll(/<h3><a\b/g)].length, upcomingEvents.length);
  assert.doesNotMatch(agenda, /class="feature-link"/);
  assert.doesNotMatch(agenda, /sessionize\.com/);
  assert.equal([...html.matchAll(/class="social-links"/g)].length, 2);
  for (const { name, url } of channels) {
    const label = url ? `${name} \\(nueva pestaña\\)` : `${name}: enlace pendiente`;
    assert.equal([...html.matchAll(new RegExp(`aria-label="${label}"`, "g"))].length, 2, name);
  }
  assert.doesNotMatch(html, /Últimos artículos|id="(?:enfoque|portfolio|recursos)"/);
});

test("la portada y las páginas dedicadas conservan la biografía y todo el detalle", async () => {
  const response = await fetch(base);
  assert.equal(response.status, 200);
  const html = await response.text();
  for (const sentence of profile.introduction) assert.ok(html.includes(sentence));
  for (const paragraph of profile.biography) assert.ok(!html.includes(paragraph));
  assert.ok(html.includes(profile.role));
  const pages = {};
  for (const path of ["sobre-mi", "sesiones", "proyectos", "contenido", "comunidad"]) {
    const response = await fetch(new URL(`/${path}`, base), { redirect: "manual" });
    assert.equal(response.status, 200);
    pages[path] = await response.text();
    assert.equal([...pages[path].matchAll(/<h1(?:\s|>)/g)].length, 1);
    assert.match(pages[path], /class="site-header shell"/);
    assert.match(pages[path], /class="site-footer shell"/);
    assert.doesNotMatch(pages[path], /<details|<summary/);
  }
  for (const paragraph of profile.biography) assert.ok(pages["sobre-mi"].includes(paragraph));
  const story = pages["sobre-mi"].match(/<section class="about-story" aria-label="Historia personal">([\s\S]*?)<\/section>/)?.[1];
  assert.ok(story, "La biografía conserva una sección con nombre accesible.");
  assert.doesNotMatch(story, /Lo bonito del camino/);
  assert.match(story, /<img[^>]+alt="Ilustración de amigos entre la montaña de Guadarrama y Vallecas, con viajes, festivales, tecnología y comunidad\."/);
  assert.match(story, /Guayekano/);
  assert.deepEqual(
    [...story.matchAll(/<p>([\s\S]*?)<\/p>/g)].map(([, paragraph]) => paragraph),
    profile.biography,
    "La presentación se sirve completa, en orden y con un párrafo semántico por bloque.",
  );
  assert.ok(profile.biography[0].startsWith("Soy Guayekano, mitad guadarrameño y mitad vallecano."));
  assert.match(profile.biography[0], /de las que habla Duro Galván\./);
  assert.doesNotMatch(profile.biography[0], /hablaba Duro Galván/);
  assert.equal(profile.biography.at(-1), "Nos vemos en los bares.");
  assert.doesNotMatch(pages["sobre-mi"], /Soy Sergio Hierro, aunque|Construir, compartir y seguir aprendiendo|Llevo más de 10 años trabajando/);
  assert.match(pages["sobre-mi"], /href="#lectura">Saltar al contenido<\/a>/);
  assert.match(pages["sobre-mi"], /<main class="about-page" id="lectura" tabindex="-1">/);
  assert.ok(pages["sobre-mi"].includes(credentials.transcriptUrl.replaceAll("&", "&amp;")));
  assert.equal(credentials.certifications.length, 6);
  assert.equal(credentials.certifications[0].title, "SQL AI Developer Associate");
  assert.equal(credentials.certifications[0].issuer, "Microsoft Certified");
  assert.equal(credentials.certifications[0].image, "/images/microsoft-associate.svg");
  assert.equal(
    credentials.certifications.find(({ title }) => title === "GitHub Copilot")?.issuer,
    "GitHub Certification",
  );
  const credentialIds = {
    "SQL AI Developer Associate": "923234ac896e504",
    "Azure AI Cloud Developer Associate": "b38abadab9473201",
    "GitHub Copilot": "AA7B1A7DE34AF2C5",
    "Azure AI Engineer Associate": "3DA3402BB8739C1A",
    "Azure Developer Associate": "33E0A17F24046881",
    "DevOps Engineer Expert": "58F88B17E8A53244",
  };
  assert.doesNotMatch(pages["sobre-mi"], /Azure AI Fundamentals|Azure Data Fundamentals|>Azure Fundamentals</);
  assert.doesNotMatch(pages["sobre-mi"], /7C82B05A3AC73917/i);
  for (const { title, image } of [...credentials.certifications, ...credentials.earlier]) {
    assert.ok(pages["sobre-mi"].includes(title));
    assert.ok(pages["sobre-mi"].includes(`src="${image}"`));
    const response = await fetch(new URL(image, base));
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), /image\/(?:png|svg\+xml)/);
  }
  assert.doesNotMatch(pages["sobre-mi"], /credential-symbol/);
  for (const certification of credentials.certifications) {
    assert.ok(pages["sobre-mi"].includes(certification.title));
    assert.ok(pages["sobre-mi"].includes(`href="${certification.href.replaceAll("&", "&amp;")}"`));
    assert.match(certification.href, /^https:\/\/learn\.microsoft\.com\/es-es\/users\/sergiohierro\/credentials\/[a-f0-9]+$/i);
    assert.equal(certification.href.split("/").at(-1)?.toLowerCase(), credentialIds[certification.title]?.toLowerCase());
  }
  assert.equal(new Set(credentials.certifications.map(({ href }) => href.toLowerCase())).size, credentials.certifications.length);
  for (const level of ["associate", "expert", "fundamentals", "specialty", "mcsa", "mcsd", "general"]) {
    const badge = await fetch(new URL(`/images/microsoft-${level}.svg`, base));
    assert.equal(badge.status, 200);
    assert.match(badge.headers.get("content-type"), /image\/svg\+xml/);
  }
  const githubCopilotBadge = await fetch(new URL("/images/github-copilot-certification.svg", base));
  assert.equal(githubCopilotBadge.status, 200);
  assert.match(githubCopilotBadge.headers.get("content-type"), /image\/svg\+xml/);
  assert.ok(pages["sobre-mi"].includes(credentials.historical));
  assert.ok(pages["sobre-mi"].includes('href="https://learn.microsoft.com/es-es/users/SergioHierro/credentials/76CC3CD94673059A"'));
  assert.match(pages["sobre-mi"], /class="credential-status">Histórica<\/p><h3>Azure IoT Developer Specialty<\/h3>/);
  assert.doesNotMatch(pages["sobre-mi"], /Expirada|expirada/);
  assert.equal(credentials.additional.length, 4);
  const additionalSection = pages["sobre-mi"].match(/<section[^>]*aria-labelledby="additional-credentials-title"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(additionalSection);
  assert.equal([...additionalSection.matchAll(/<span class="feature-link">Ver credencial<\/span>/g)].length, 4);
  assert.match(additionalSection, /href="\/images\/smart-cities-certificate\.png"[^>]*>[\s\S]*?Experto en Infraestructuras Inteligentes: Smart Cities[\s\S]*?Ver credencial/);
  const smartCitiesCertificate = await fetch(new URL("/images/smart-cities-certificate.png", base));
  assert.equal(smartCitiesCertificate.status, 200);
  assert.match(smartCitiesCertificate.headers.get("content-type"), /image\/png/);
  assert.doesNotMatch(pages["sobre-mi"], /Ver en mi expediente|La vigencia y los detalles actualizados|Fuente: mi expediente público/);
  assert.equal([...pages["sobre-mi"].matchAll(/<span class="feature-link">Sobre esta certificación<\/span>/g)].length, credentials.certifications.length + 1);
  for (const credential of credentials.additional) {
    assert.ok(pages["sobre-mi"].includes(credential.title));
    if ("description" in credential) assert.ok(!pages["sobre-mi"].includes(credential.description));
    if ("href" in credential) assert.ok(pages["sobre-mi"].includes(`href="${credential.href.replaceAll("&", "&amp;")}"`));
    const image = await fetch(new URL(credential.image, base));
    assert.equal(image.status, 200);
    assert.match(image.headers.get("content-type"), /image\/png/);
  }
  for (const [path, entries] of [["proyectos", projects], ["sesiones", talks]]) {
    for (const entry of entries) {
      assert.ok(pages[path].includes(entry.title));
      assert.ok(pages[path].includes(`href="${entry.href}"`));
      assert.ok(pages[path].includes(entry.description));
      if ("detail" in entry) assert.ok(pages[path].includes(entry.detail));
      if ("category" in entry) assert.ok(pages[path].includes(entry.category));
    }
  }
  const sessionsPlaylist = videoPlaylists.find((playlist) => playlist.title === "Sesiones");
  assert.ok(sessionsPlaylist);
  for (const video of sessionsPlaylist.videos.slice(0, 5)) {
    const href = `https://www.youtube.com/watch?v=${video.id}&amp;list=${sessionsPlaylist.id}`;
    assert.ok(pages.sesiones.includes(`href="${href}"`));
    assert.ok(pages.sesiones.includes(video.title));
    assert.ok(!pages.contenido.includes(video.id));
    assert.ok(pages.sesiones.includes(youtubeThumbnailUrl(video.id)));
  }
  assert.equal(
    [...pages.sesiones.matchAll(new RegExp(`href="https://www\\.youtube\\.com/watch\\?v=[^"]*&amp;list=${sessionsPlaylist.id}"`, "g"))].length,
    Math.min(sessionsPlaylist.videos.length, 5),
  );
  assert.match(pages.sesiones, /aria-roledescription="carrusel"/);
  assert.match(pages.contenido, /href="\/articulos"/);
  assert.match(pages.contenido, /Artículos para profundizar en arquitectura, IA y desarrollo/);
  assert.doesNotMatch(pages.contenido, /Los cinco últimos|Mi canal personal/);
  const articleCollection = pages.contenido.match(/<section class="content-collection" aria-labelledby="content-articles-title">([\s\S]*?)<\/section>/)?.[1];
  assert.ok(articleCollection);
  assert.equal([...articleCollection.matchAll(/class="archive-card panel"/g)].length, 4);
  for (const publication of publications.slice(0, 4)) assert.ok(pages.contenido.includes(`href="/articulos/${publication.slug}"`));
  assert.match(pages.contenido, /alt="SertxitoLab: laboratorio de tecnología, código y experimentación"/);
  assert.match(pages.contenido, /alt="iaiaYo: conversaciones, experiencias e ideas sin filtros"/);
  assert.match(pages.contenido, /alt="Tech Riders Talks"/);
  assert.doesNotMatch(pages.contenido, /Estreno · /);
  assert.equal([...pages.contenido.matchAll(/class="content-collection content-showcase/g)].length, 3);
  assert.equal([...pages.contenido.matchAll(/class="content-collection content-showcase content-showcase-reverse"/g)].length, 1);
  assert.equal(videoPlaylists.length, 4);
  for (const playlist of videoPlaylists.filter(({ title }) => title !== "Sesiones")) {
    assert.ok(pages.contenido.includes(playlist.title));
    assert.ok(pages.contenido.includes(`href="https://www.youtube.com/playlist?list=${playlist.id}"`));
    for (const video of playlist.videos.slice(0, 5)) {
      assert.ok(pages.contenido.includes(video.title.replaceAll("&", "&amp;")) || pages.contenido.includes(video.title));
      assert.ok(pages.contenido.includes(youtubeThumbnailUrl(video.id)));
    }
    assert.equal(
      [...pages.contenido.matchAll(new RegExp(`href="https://www\\.youtube\\.com/watch\\?v=[^"]*&amp;list=${playlist.id}"`, "g"))].length,
      Math.min(playlist.videos.length, 5),
    );
    for (const video of playlist.videos.slice(5)) assert.ok(!pages.contenido.includes(video.id));
  }
  const newestTalks = videoPlaylists.find(({ title }) => title === "Tech Riders Talks");
  assert.ok(pages.contenido.includes(newestTalks.videos[0].title));
  assert.ok(pages.contenido.includes(youtubeVideoUrl(newestTalks.videos[0].id, newestTalks.id).replaceAll("&", "&amp;")));
  assert.equal([...pages.contenido.matchAll(/aria-roledescription="carrusel"/g)].length, 2);
  assert.equal([...pages.contenido.matchAll(/class="playlist-empty panel"/g)].length, 2);
  assert.equal(speakerCommunities.length, 12);
  assert.equal(speakerCommunities[0].title, "Fabric User Group ESP");
  assert.equal(speakerCommunities[0].href, "https://community.fabric.microsoft.com/group/FabricUserGroupESP");
  for (const item of speakerCommunities) {
    assert.ok(pages.comunidad.includes(item.title));
    assert.ok(pages.comunidad.includes(`href="${item.href}"`));
    if (item.logo) {
      assert.ok(pages.comunidad.includes(`url=${encodeURIComponent(item.logo)}`));
      const logo = await fetch(new URL(item.logo, base));
      assert.equal(logo.status, 200);
      assert.match(logo.headers.get("content-type"), /^image\//);
    }
  }
  const collaborations = pages.comunidad.match(/<section class="speaker-events panel"[\s\S]*?<\/section>/)?.[0];
  assert.ok(collaborations);
  assert.doesNotMatch(collaborations, /Próximo|Celebrado|Noviembre|Pozuelo/);
  assert.doesNotMatch(collaborations, /→/);
  assert.equal([...collaborations.matchAll(/class="community-partner"/g)].length, speakerCommunities.length);
  assert.ok(pages.comunidad.includes(community.volunteering));
  assert.equal(volunteeringPrograms.length, 2);
  const programSection = pages.comunidad.match(/<ul class="volunteering-programs">([\s\S]*?)<\/ul>/)?.[1];
  assert.ok(programSection);
  assert.ok(programSection.indexOf("Emprende por el Clima") < programSection.indexOf("ORIENTA-T"));
  for (const program of volunteeringPrograms) {
    assert.ok(pages.comunidad.includes(program.title));
    assert.ok(pages.comunidad.includes(program.description));
    assert.ok(pages.comunidad.includes(`href="${program.href}"`));
  }
  assert.match(pages.comunidad, /href="https:\/\/fundacionjaes\.org\/"/);
  const jaLogo = await fetch(new URL("/images/junior-achievement.png", base));
  assert.equal(jaLogo.status, 200);
  assert.match(pages.contenido, /href="https:\/\/www\.youtube\.com\/@sertxito"[^>]*>Visitar el canal/);
  assert.ok(pages.comunidad.includes(`href="${community.links[0].href}"`));
  assert.match(pages.comunidad, /<h2 id="community-title"><a href="https:\/\/www\.techriders\.es\/" target="_blank" rel="noopener noreferrer"><img[^>]+alt="Tech Riders"/);
  assert.match(pages.comunidad, /class="button-outline"[^>]*>Conoce Junior Achievement<\/a>/);
  assert.match(pages.comunidad, /<h2 id="volunteering-title"><a class="volunteering-brand"/);
  assert.ok(pages.comunidad.includes(encodeURIComponent("/images/techriders-logo.png")));
  assert.match(pages.comunidad, /Donde me implico especialmente/);
  const supportSection = pages.comunidad.match(/<section class="community-support"[\s\S]*?<\/section>/)?.[0];
  assert.ok(supportSection);
  assert.match(supportSection, /<h2 id="community-support-title">Causas con las que colaboro<\/h2>/);
  assert.ok(supportSection.includes("Hay muchas formas de ayudar. Estas son algunas de las iniciativas con las que intento aportar mi granito de arena, directamente o a través de comunidades y eventos con los que comparto valores."));
  for (const cause of community.support) {
    assert.ok(supportSection.includes(cause.title));
    assert.ok(supportSection.includes(cause.initiative));
    assert.ok(supportSection.includes(cause.collaboration));
    const optimizedImageUrl = cause.logo.endsWith(".svg") ? cause.logo : `url=${encodeURIComponent(cause.logo)}`;
    assert.ok(supportSection.includes(optimizedImageUrl));
    assert.ok(supportSection.includes(`<a class="community-support-logo" href="${cause.href}" target="_blank" rel="noopener noreferrer" aria-label="${cause.title}"><img`));
    assert.ok(supportSection.includes(cause.description));
    const logo = await fetch(new URL(cause.logo, base));
    assert.equal(logo.status, 200);
  }
  assert.match(supportSection, /100 % del patrocinio se destina a la Fundación/);
  assert.doesNotMatch(supportSection, /class="community-partner|class="community-initiative|€|euros|donado por Sertxito/i);
  assert.match(pages.comunidad, /Copilot Dev Days/);
  assert.match(pages.comunidad, /Tech Riders League/);
  assert.match(pages.comunidad, /Convertir comunidad en oportunidades reales/);
  assert.match(pages.comunidad, /Mi aportación a la comunidad va mucho más allá de hacer sesiones/);
  assert.match(pages.comunidad, /tecnología, experiencia profesional y personas/);
  assert.match(pages.comunidad, /aprender, compartir y crear oportunidades para que otros también puedan crecer/);
  assert.match(pages.comunidad, /35 sesiones en el último año/);
  assert.match(pages.comunidad, /4 eventos · Hackathon final · 5 comunidades/);
  assert.match(pages.comunidad, /<a href="https:\/\/www\.techriders\.es\/fp-tour" target="_blank" rel="noopener noreferrer">#FPTour<\/a>/);
  assert.match(pages.comunidad, /<a href="https:\/\/githubcopilotdevdaysmadrid\.techriders\.es\/" target="_blank" rel="noopener noreferrer">Copilot Dev Days<\/a>/);
  assert.doesNotMatch(pages.comunidad, /<a[^>]+>Tech Riders League<\/a>/);
  assert.doesNotMatch(pages.comunidad, /Origen y comunidad abierta|Formación y otras colaboraciones/);
  assert.doesNotMatch(pages.comunidad, /Tech Riders en acción|Tutoriales de la comunidad|Pódcast Tech Riders|YouTube de Tech Riders|GitHub de Tech Riders/);
  for (const key of ["leadership"]) {
    assert.ok(pages.comunidad.includes(community[key]), key);
  }
  assert.match(pages.comunidad, /<strong>tecnología, experiencia profesional y personas<\/strong>/);
  assert.match(pages.comunidad, /<strong>aprender, compartir y crear oportunidades para que otros también puedan crecer<\/strong>/);
  assert.doesNotMatch(pages.comunidad, /community-manifesto|sin promesas de empleo inmediato/);
  for (const initiative of community.initiatives) {
    assert.ok(pages.comunidad.includes(initiative.title));
    assert.ok(pages.comunidad.includes(initiative.contribution));
    assert.ok(pages.comunidad.includes(initiative.description));
  }
  assert.doesNotMatch(html, /Contacto y redes|contact-details|pending-channels|id="contacto"|href="#contacto"/);
  assert.ok(html.includes(`href="${profile.contactUrl}"`));
  for (const [, attributes] of html.matchAll(/<a\b([^>]+)>/g)) {
    if (/href="https:/.test(attributes)) {
      assert.ok(attributes.includes('target="_blank"'));
      assert.ok(attributes.includes('rel="noopener noreferrer"'));
    }
  }
  assert.doesNotMatch(html, /gmail\.com|API_KEY|Bearer |1\.950 seguidores|certificación vigente/i);
});

test("las últimas publicaciones incluyen artículos, episodios y sesiones ordenados por fecha", async () => {
  const response = await fetch(base);
  assert.equal(response.status, 200);
  const html = await response.text();
  const expected = [
    ...publications.map(({ slug, title, date, image }) => ({ title, date, image, href: `/articulos/${slug}` })),
    ...videoPlaylists.filter(({ title }) => title === "Tech Riders Talks" || title === "Sesiones").flatMap(({ id, videos }) =>
      videos.filter(({ publishedAt }) => publishedAt).map((video) => ({
        title: video.title,
        date: video.announcedAt ?? video.publishedAt,
        image: youtubeThumbnailUrl(video.id),
        href: youtubeVideoUrl(video.id, id),
      })),
    ),
  ].toSorted((left, right) => right.date.localeCompare(left.date)).slice(0, 5);
  const rows = [...html.matchAll(/<a class="publication-row"[^>]*>[\s\S]*?<\/a>/g)].map(([row]) => row);
  assert.equal(rows.length, 5);
  const sessionRow = rows.find((row) => row.includes("84- Integrando agentes en sistemas empresariales"));
  if (expected.some(({ href }) => href.includes("g6mH-qWUZxE"))) {
    assert.ok(sessionRow);
    assert.ok(sessionRow.includes("<p>Sesión</p>"));
    assert.ok(sessionRow.includes('href="https://www.youtube.com/watch?v=g6mH-qWUZxE&amp;list=PLKhk-tC3DE3o"'));
    assert.ok(sessionRow.includes('dateTime="2026-12-02"'));
    assert.ok(sessionRow.includes('target="_blank"'));
    assert.ok(sessionRow.includes('rel="noopener noreferrer"'));
  }
  for (const [index, publication] of expected.entries()) {
    const row = rows[index];
    assert.ok(plainText(row).includes(publication.title), publication.title);
    assert.ok(row.includes(`href="${publication.href.replaceAll("&", "&amp;")}"`), publication.href);
    assert.ok(row.includes(`dateTime="${publication.date}"`), publication.date);
    assert.ok(row.includes(publication.image.startsWith("https://") ? publication.image : encodeURIComponent(publication.image)), publication.image);
    const cover = await fetch(new URL(publication.image, base));
    assert.equal(cover.status, 200);
    assert.match(cover.headers.get("content-type"), /^image\/(?:png|jpeg)$/);
  }
});

function plainText(html) {
  return html.replace(/<[^>]*>/g, "").replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&")
    .replace(/\s+/g, " ").trim();
}

test("el archivo y cada artículo se leen aquí completos, no son redirecciones a LinkedIn", async () => {
  const archive = await fetch(new URL("/articulos", base), { redirect: "manual" });
  assert.equal(archive.status, 200);
  const archiveHtml = await archive.text();
  for (const publication of publications) {
    assert.ok(archiveHtml.includes(`href="/articulos/${publication.slug}"`));
    const response = await fetch(new URL(`/articulos/${publication.slug}`, base), { redirect: "manual" });
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1);
    assert.ok(plainText(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "").includes(publication.title));
    assert.match(html, /property="og:type" content="article"/);
    const body = html.match(/<div class="article-body(?: [^"]*)?">([\s\S]*?)<\/div>/)?.[1];
    assert.ok(body, publication.slug);
    const markdown = await readPublication(publication);
    const expected = renderToStaticMarkup(createElement(Markdown, { skipHtml: true, remarkPlugins: [remarkGfm] }, markdown));
    const bodyWithoutIcons = body.replace(/<span class="article-resource-icon-npm" aria-hidden="true">npm<\/span>/g, "");
    assert.equal(plainText(bodyWithoutIcons), plainText(expected), `Texto incompleto: ${publication.slug}`);
    assert.doesNotMatch(body, /Recomendado por LinkedIn|media\.licdn\.com/);
    for (const [, image] of markdown.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) {
      assert.ok(body.includes(`src="${image}"`), image);
      const asset = await fetch(new URL(image, base));
      assert.equal(asset.status, 200);
      assert.match(asset.headers.get("content-type"), /^image\//);
    }
    assert.ok(html.includes(`src="${publication.image}"`), "La portada debe conservar el archivo original sin recompresión.");
    assert.doesNotMatch(body, /\/_next\/image\?/);
  }
  const missing = await fetch(new URL("/articulos/no-existe", base));
  assert.equal(missing.status, 404);
});

test("el icono de identidad se sirve localmente", async () => {
  const response = await fetch(new URL("/icon.svg", base));
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /image\/svg\+xml/);
  assert.match(await response.text(), /<svg/);
  const mark = await fetch(new URL("/images/sertxito-mark.svg", base));
  assert.equal(mark.status, 200);
  assert.match(mark.headers.get("content-type"), /image\/svg\+xml/);
  for (const route of ["/", "/sobre-mi", "/articulos", "/articulos/legacy-sql-server"]) {
    const page = await fetch(new URL(route, base));
    const html = await page.text();
    assert.equal([...html.matchAll(/class="brand"/g)].length, 2);
    assert.ok(html.includes("/images/sertxito-mark.svg"));
    assert.match(html, /class="site-header shell"/);
    assert.match(html, /class="site-footer shell"/);
    assert.equal([...html.matchAll(/class="social-links"/g)].length, 2);
    assert.match(html, /class="footer-motto">#NosPaganPorPensar/);
    assert.match(html, new RegExp(`class="footer-copyright">© (?:<!-- -->)?${new Date().getFullYear()}(?:<!-- -->)? Sergio Hierro\\. Todos los derechos reservados\\.<\\/p>`));
    for (const { id, label } of navigation) {
      const href = `/${id}`;
      assert.ok(html.includes(`href="${href}"`));
      assert.ok(html.includes(`>${label}</a>`));
    }
  }
});

test("las URLs antiguas redirigen permanentemente al archivo y a cada artículo", async () => {
  for (const path of ["", ...publications.map(({ slug }) => `/${slug}`)]) {
    const response = await fetch(new URL(`/publicaciones${path}?origen=enlace`, base), { redirect: "manual" });
    assert.equal(response.status, 308);
    const destination = new URL(response.headers.get("location"), base);
    assert.equal(destination.pathname, `/articulos${path}`);
    assert.equal(destination.search, "?origen=enlace");
  }
});

test("los recursos enlazados se sirven correctamente para estilos y navegación", async () => {
  const response = await fetch(base);
  assert.equal(response.status, 200);
  const html = await response.text();
  const stylesheet = html.match(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/)?.[1];
  assert.ok(stylesheet, "Falta la hoja de estilos en el HTML.");
  const stylesheetUrl = new URL(stylesheet.replaceAll("&amp;", "&"), base);
  assert.equal(stylesheetUrl.origin, base.origin);
  const css = await fetch(stylesheetUrl);
  assert.equal(css.status, 200);
  assert.match(css.headers.get("content-type"), /text\/css/);
  const content = await css.text();
  for (const selector of [".stats-bar", ".social-links", ".feature-grid", ".editorial-grid"]) {
    assert.ok(content.includes(selector), selector);
  }
  const scripts = [...html.matchAll(/<script\b[^>]*src="([^"]+)"/g)];
  assert.ok(scripts.length, "Faltan los scripts necesarios para la navegación cliente.");
  for (const [, script] of scripts) {
    const scriptUrl = new URL(script.replaceAll("&amp;", "&"), base);
    assert.equal(scriptUrl.origin, base.origin);
    const response = await fetch(scriptUrl);
    assert.equal(response.status, 200, scriptUrl.pathname);
    assert.match(response.headers.get("content-type"), /javascript/);
  }
});
