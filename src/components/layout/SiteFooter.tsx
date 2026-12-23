import Link from "next/link";
import { footerColumns, siteConfig } from "@/config/site";
import { Logo } from "./Logo";

export function SiteFooter() {
  const chatHref = siteConfig.whatsapp ? `https://wa.me/${siteConfig.whatsapp}` : "#";

  return (
    <>
      <footer className="site-footer">
        <div className="wrap">
          <div className="foot-grid">
            <div className="foot-brand">
              <Logo />
              <p>{siteConfig.tagline}</p>
              <div className="socials">
                <a href="#" aria-label="Instagram">IG</a>
                <a href="#" aria-label="Facebook">FB</a>
                <a href={chatHref} aria-label="WhatsApp">WA</a>
                <a href={`mailto:${siteConfig.email}`} aria-label="Email">@</a>
              </div>
            </div>
            {footerColumns.map((col) => (
              <div key={col.title}>
                <h4>{col.title}</h4>
                <ul>
                  {col.links.map((l) => (
                    <li key={l.label}><Link href={l.href}>{l.label}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="foot-bottom">
            <span>© {new Date().getFullYear()} {siteConfig.name}. Made with love in India.</span>
            <span className="legal"><a href="#">Privacy</a> · <a href="#">Terms</a></span>
          </div>
        </div>
      </footer>
      <a className="chat-fab" href={chatHref} aria-label="Chat with us on WhatsApp"><span aria-hidden>💬</span><span className="chat-label">Chat with us</span></a>
    </>
  );
}
