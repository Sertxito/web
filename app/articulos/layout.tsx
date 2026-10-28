import { SiteHeader, SiteFooter } from "../site-chrome";

export default function PublicationsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <a className="skip-link" href="#lectura">Saltar al contenido</a>
      <SiteHeader />
      <div className="reading-shell shell">{children}</div>
      <SiteFooter />
    </>
  );
}
