import { Brand } from "./brand";
import { StickyHeader } from "./sticky-header";
import { channels, navigation } from "@/lib/content";

export type IconName =
  | "people" | "chart" | "graduation" | "calendar" | "heart"
  | "cube" | "code" | "edit" | "rocket" | "cloud" | "shield"
  | "chip" | "gauge" | "microphone"
  | (typeof channels)[number]["name"];

const iconPaths: Record<IconName, React.ReactNode> = {
  microphone: <><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8" /></>,
  people: <><circle cx="9" cy="7" r="3" /><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6m2 4a5 5 0 0 1 3 5v2" /></>,
  chart: <><path d="M3 21h18M5 16h3v5H5zm6-6h3v11h-3zm6-7h3v18h-3z" /></>,
  graduation: <><path d="m2 9 10-5 10 5-10 5L2 9Zm4 2v6c4 3 8 3 12 0v-6m4-2v8" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 2v6m10-6v6M3 11h18" /></>,
  heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />,
  cube: <><path d="m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 10L3 7m9 5 9-5m-9 5v10M7.5 4.5l9 5" /></>,
  code: <path d="m7 6-5 6 5 6m10-12 5 6-5 6M14 3l-4 18" />,
  edit: <><path d="M12 4H5a2 2 0 0 0-2 2v14h15a2 2 0 0 0 2-2v-7M9 15l1-5L19 1l4 4-9 9-5 1Zm8-12 4 4" /></>,
  rocket: <><path d="M9 15 4 20m4-8-5 1-1 5 5-1m5-9 1-5 5-1-1 5M8 16l-1-5C12 4 16 2 22 2c0 6-2 10-9 15l-5-1Z" /><circle cx="16" cy="8" r="2" /></>,
  cloud: <path d="M6 18a5 5 0 1 1 1-10 6 6 0 0 1 11 2 4 4 0 0 1 0 8H6Z" />,
  shield: <path d="m12 2 8 3v6c0 5-4 8-8 11-4-3-8-6-8-11V5l8-3Zm-4 9 3 3 5-5" />,
  chip: <><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 1v5m6-5v5M9 18v5m6-5v5M1 9h5m-5 6h5m12-6h5m-5 6h5M10 10h4v4h-4z" /></>,
  gauge: <><path d="M3 19a10 10 0 1 1 18 0M12 13l5-6" /><circle cx="12" cy="13" r="2" /></>,
  LinkedIn: <><rect x="3" y="3" width="18" height="18" rx="1" /><path d="M7 10v7m4 0v-7m0 3a3 3 0 0 1 6 0v4" /><circle cx="7" cy="7" r=".8" fill="currentColor" /></>,
  GitHub: <path d="M9 21c-5 1-5-2-7-2m14 3v-4a4 4 0 0 0-1-3c3-.4 6-1.5 6-6a5 5 0 0 0-1.5-3.5A5 5 0 0 0 19 2s-1.5-.5-4 1a13 13 0 0 0-6 0C6.5 1.5 5 2 5 2a5 5 0 0 0-.5 3.5A5 5 0 0 0 3 9c0 4.5 3 5.6 6 6a4 4 0 0 0-1 3v4" />,
  YouTube: <><rect x="2" y="5" width="20" height="14" rx="4" /><path d="m10 9 6 3-6 3V9Z" fill="currentColor" stroke="none" /></>,
  Instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" /></>,
  TikTok: <path d="M14 3v13a4 4 0 1 1-4-4m4-9c1 4 3 6 7 6" />,
  X: <><path d="m4 3 16 18h-4L0 3h4Z" transform="translate(2 0)" /><path d="m21 3-7 8m-4 3-7 7" /></>,
};

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {iconPaths[name]}
    </svg>
  );
}

function SocialLinks() {
  return (
    <ul className="social-links" aria-label="Redes sociales">
      {channels.map((channel) => (
        <li key={channel.name} data-platform={channel.name}>
          {channel.url ? (
            <a className="social-icon" href={channel.url} target="_blank" rel="noopener noreferrer" aria-label={`${channel.name} (nueva pestaña)`} title={channel.name}><Icon name={channel.name} /></a>
          ) : (
            <span className="social-icon" role="img" aria-label={`${channel.name}: enlace pendiente`} title={`${channel.name}: URL pendiente de confirmar`}><Icon name={channel.name} /></span>
          )}
        </li>
      ))}
    </ul>
  );
}

export function SiteHeader({ home = false }: { home?: boolean }) {
  const prefix = home ? "" : "/";
  return (
    <StickyHeader home={home}>
      <a className="brand-link" href={`${prefix}#principal`} aria-label="Sertxito · Inicio"><Brand /></a>
      <nav aria-label="Navegación principal">
        <ul>{navigation.map(({ label, id }) => <li key={id}><a href={`/${id}`}>{label}</a></li>)}</ul>
      </nav>
      <div className="header-actions"><SocialLinks /></div>
    </StickyHeader>
  );
}

export function SiteFooter({ home = false }: { home?: boolean }) {
  return (
    <footer className="site-footer shell">
      <div className="footer-brand"><a className="brand-link" href={home ? "#principal" : "/#principal"} aria-label="Sertxito · Inicio"><Brand /></a><p>Sergio Hierro · Tecnología, personas e impacto</p></div>
      <SocialLinks />
      <p className="footer-motto">#NosPaganPorPensar</p>
      <p className="footer-copyright">© {new Date().getFullYear()} Sergio Hierro. Todos los derechos reservados.</p>
    </footer>
  );
}
