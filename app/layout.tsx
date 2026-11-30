import type { Metadata } from "next";
import { profile } from "@/lib/content";
import "./globals.css";

export const SITE_URL = "https://www.sertxito.es";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Sergio Hierro · Sertxito — Arquitectura en la nube con criterio",
  description: profile.description,
  applicationName: "Sertxito",
  authors: [{ name: "Sergio Hierro" }],
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
  openGraph: {
    title: "Sergio Hierro · Sertxito",
    description: profile.description,
    locale: "es_ES",
    type: "website",
    url: SITE_URL,
    siteName: "Sertxito",
    images: [{ url: "/images/sertxito-mark.svg", width: 512, height: 512, alt: "Sertxito" }],
  },
  twitter: {
    card: "summary",
    title: "Sergio Hierro · Sertxito",
    description: profile.description,
    images: ["/images/sertxito-mark.svg"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Sergio Hierro",
    alternateName: "Sertxito",
    url: SITE_URL,
    jobTitle: profile.role,
    address: { "@type": "PostalAddress", addressLocality: "Madrid", addressCountry: "ES" },
    sameAs: [
      "https://www.linkedin.com/in/shierroc/",
      "https://github.com/Sertxito",
      "https://www.youtube.com/@sertxito",
      "https://www.instagram.com/sertxito/",
      "https://www.tiktok.com/@sertxito",
      "https://x.com/Sertxito",
    ],
  };
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Sertxito",
    url: SITE_URL,
    inLanguage: "es",
  };

  return (
    <html lang="es">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }} />
        {children}
      </body>
    </html>
  );
}
