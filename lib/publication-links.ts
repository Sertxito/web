export type ArticleResourceKind = "github" | "npm";

export function getArticleResourceKind(href?: string): ArticleResourceKind | undefined {
  if (!href) return undefined;

  const parsedHref = new URL(href, "https://local.invalid");
  const destination = parsedHref.hostname === "www.linkedin.com"
    ? parsedHref.searchParams.get("url")
    : href;
  if (!destination) return undefined;

  const hostname = new URL(destination, "https://local.invalid").hostname.toLowerCase().replace(/^www\./, "");
  if (hostname === "github.com") return "github";
  if (hostname === "npmjs.com") return "npm";
}
