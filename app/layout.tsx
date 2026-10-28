import type { Metadata } from "next";
import { profile } from "@/lib/content";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sergio Hierro · Sertxito — Arquitectura en la nube con criterio",
  description: profile.description,
  applicationName: "Sertxito",
  authors: [{ name: "Sergio Hierro" }],
  robots: { index: true, follow: true },
  openGraph: {
    title: "Sergio Hierro · Sertxito",
    description: profile.description,
    locale: "es_ES",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
