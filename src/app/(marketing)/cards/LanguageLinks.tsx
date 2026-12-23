import Link from "next/link";
import { CARD_LANDINGS } from "@/features/invitation-cards";
import styles from "./cards.module.css";

/** Links between the language pages (also used on /cards). */
export function LanguageLinks({ current }: { current?: string }) {
  return (
    <section className="section alt">
      <div className="wrap center">
        <h2>Wedding cards in your language</h2>
        <ul className={styles.langLinks}>
          {current && <li><Link href="/cards">English · Wedding invitation card</Link></li>}
          {CARD_LANDINGS.filter((x) => x.slug !== current).map((x) => (
            <li key={x.slug}>
              <Link href={`/cards/${x.slug}`} hrefLang={x.tag}>
                <span lang={x.tag}>{x.native}</span> · {x.alsoCalled[0]}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
