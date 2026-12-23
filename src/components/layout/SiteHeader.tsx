"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { navGroups } from "@/config/site";
import { Logo } from "./Logo";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <a className="skip" href="#main-content">Skip to main content</a>
      <header className="site-header">
        <div className="header-pill">
          <Logo />
          <nav id="site-nav" className={`nav${open ? " open" : ""}`} onClick={() => setOpen(false)}>
            {navGroups.map((g) => (
              <div className="nav-group" key={g.title}>
                <b>{g.title}</b>
                {g.links.map((l) => (
                  <Link key={l.label} href={l.href} aria-current={pathname === l.href ? "page" : undefined}>
                    {l.label}
                  </Link>
                ))}
              </div>
            ))}
            <Link className="btn btn-ghost btn-sm" href="/studio">Sign in</Link>
            <Link className="btn btn-primary btn-sm" href="/invitations#designs">Start designing</Link>
          </nav>
          <button
            className="menu-btn"
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="site-nav"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </header>
    </>
  );
}
