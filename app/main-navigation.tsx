"use client";

import { usePathname } from "next/navigation";
import { navigation } from "@/lib/content";

export function MainNavigation() {
  const pathname = usePathname();
  return (
    <nav aria-label="Navegación principal">
      <ul>{navigation.map(({ label, id }) => (
        <li key={id}><a href={`/${id}`} aria-current={pathname === `/${id}` ? "page" : undefined}>{label}</a></li>
      ))}</ul>
    </nav>
  );
}
