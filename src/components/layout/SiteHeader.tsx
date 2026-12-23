"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { exploreLinks, navGroups, navLinks } from "@/config/site";
import { ExploreIconSvg } from "./ExploreIcons";
import { Logo } from "./Logo";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [explore, setExplore] = useState(false);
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
                {g.links.map((l) => (
                  <Link key={l.label} href={l.href} aria-current={pathname === l.href ? "page" : undefined}>
                    {l.label}
                  </Link>
                ))}
              </div>
            ))}
            <div className="nav-group">
              {navLinks.map((l) => (
                <Link key={l.label} href={l.href} aria-current={pathname === l.href ? "page" : undefined}>
                  {l.label}
                </Link>
              ))}
            </div>
            <div
              className={`nav-explore${explore ? " open" : ""}`}
              onKeyDown={(e) => e.key === "Escape" && setExplore(false)}
              onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setExplore(false)}
            >
              <button
                type="button"
                id="explore-title"
                aria-expanded={explore}
                aria-controls="explore-list"
                onClick={(e) => { e.stopPropagation(); setExplore((v) => !v); }}
              >
                Explore
              </button>
              <ul id="explore-list" aria-labelledby="explore-title">
                {exploreLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} aria-current={pathname === l.href ? "page" : undefined}>
                      <ExploreIconSvg name={l.icon} />
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <Link className="btn btn-ghost btn-sm" href="/studio">Sign in</Link>
            <Link className="btn btn-primary btn-sm" href="/cards#designs">Start designing</Link>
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
