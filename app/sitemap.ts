import type { MetadataRoute } from "next";
import { publications } from "@/lib/content";
import { SITE_URL } from "./layout";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/sobre-mi",
    "/sesiones",
    "/proyectos",
    "/contenido",
    "/comunidad",
    "/articulos",
  ];

  return [
    ...routes.map((route) => ({
      url: `${SITE_URL}${route}`,
      changeFrequency: route === "" ? ("weekly" as const) : ("monthly" as const),
      priority: route === "" ? 1 : route === "/articulos" ? 0.8 : 0.7,
    })),
    ...publications.map((publication) => ({
      url: `${SITE_URL}/articulos/${publication.slug}`,
      lastModified: publication.date,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
