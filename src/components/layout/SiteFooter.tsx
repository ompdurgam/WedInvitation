import Link from "next/link";
import { footerColumns, siteConfig } from "@/config/site";
import { Logo } from "./Logo";

export function SiteFooter() {
  const chatHref = siteConfig.whatsapp ? `https://wa.me/${siteConfig.whatsapp}` : "/contact";

  return (
    <>
      <footer className="site-footer">
        <div className="wrap">
          <div className="foot-grid">
            <div className="foot-brand">
              <Logo />
              <p>{siteConfig.tagline}</p>
              <div className="socials">
                {siteConfig.instagram && <a href={siteConfig.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">IG</a>}
                {siteConfig.facebook && <a href={siteConfig.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook">FB</a>}
                {siteConfig.whatsapp && <a href={chatHref} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">WA</a>}
                <a href={`mailto:${siteConfig.email}`} aria-label="Email">@</a>
              </div>
            </div>
            {footerColumns.map((col) => (
              <div key={col.title}>
                <h2>{col.title}</h2>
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
            <span className="legal"><Link href="/privacy-policy">Privacy</Link> · <Link href="/terms">Terms</Link> · <Link href="/refund-policy">Refunds</Link></span>
          </div>
        </div>
      </footer>
      <a className="chat-fab" href={chatHref} aria-label="Chat with us on WhatsApp"><span aria-hidden>💬</span><span className="chat-label">Chat with us</span></a>
    </>
  );
}
