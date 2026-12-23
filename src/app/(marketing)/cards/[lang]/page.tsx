import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Petals } from "@/components/motion";
import { JsonLd, serviceLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/config/seo";
import { CARD_LANDINGS, InvitationStudio, TEMPLATES, cardAlternates, landingBySlug } from "@/features/invitation-cards";
import { LanguageLinks } from "../LanguageLinks";
import styles from "../cards.module.css";

type Params = { lang: string };

export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return CARD_LANDINGS.map((l) => ({ lang: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const l = landingBySlug((await params).lang);
  if (!l) return {};
  const path = `/cards/${l.slug}`;
  const base = pageMetadata({
    title: `${l.h1} | ${l.alsoCalled[0].replace(/\b\w/g, (c) => c.toUpperCase())} Maker, Free`,
    description: `${l.roman} ${l.intro}`.slice(0, 160),
    path,
    absolute: true,
  });
  return {
    ...base,
    keywords: [...l.alsoCalled, `${l.english.toLowerCase()} wedding card`, `${l.english.toLowerCase()} wedding invitation`],
    alternates: { canonical: path, languages: cardAlternates() },
    openGraph: { ...base.openGraph, locale: l.tag.replace("-", "_") },
  };
}

/** /cards/hindi, /cards/telugu, …: the card maker introduced in that language, opening in it. */
export default async function CardLanguagePage({ params }: { params: Promise<Params> }) {
  const l = landingBySlug((await params).lang);
  if (!l) notFound();

  return (
    <>
      <JsonLd
        data={serviceLd({
          name: `${l.english} wedding invitation card maker`,
          description: l.roman,
          path: `/cards/${l.slug}`,
          price: 0,
        })}
      />
      <section className={styles.hero} lang={l.tag}>
        <Petals />
        <div className={styles.heroInner} data-rise>
          <p className="eyebrow" style={{ justifyContent: "center" }}>{l.native} · {l.english}</p>
          <h1>{l.h1}</h1>
          <p className={styles.heroLead}>{l.intro}</p>
          <p className={styles.heroNote} lang="en-IN">{l.roman}</p>
          <ul className={styles.langPoints}>
            {l.points(TEMPLATES.length).map((p) => <li key={p}>{p}</li>)}
          </ul>
          <a className="btn btn-primary" href="#designs">{l.cta} ↓</a>
          <p className={styles.alsoCalled} lang="en-IN">Also called: {l.alsoCalled.join(" · ")}</p>
        </div>
      </section>

      <InvitationStudio initialLang={l.code} />

      <LanguageLinks current={l.slug} />
    </>
  );
}
