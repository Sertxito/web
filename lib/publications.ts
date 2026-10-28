import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Publication } from "./content";

export async function readPublication(publication: Publication) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(publication.slug)) {
    throw new Error(`Slug de publicación no válido: ${publication.slug}`);
  }
  const markdown = await readFile(path.join(process.cwd(), "content", "publications", `${publication.slug}.md`), "utf8");
  if (!markdown.trim()) throw new Error(`La publicación "${publication.slug}" no tiene contenido.`);
  return markdown;
}
