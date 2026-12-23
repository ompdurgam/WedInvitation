import styles from "./ProsePage.module.css";

type Props = {
  eyebrow?: string;
  title: string;
  /** e.g. "Last updated 23 December 2026" */
  meta?: string;
  lead?: string;
  children: React.ReactNode;
};

/** Long-form text pages (policies, about, blog posts): readable column, phone-first type. */
export function ProsePage({ eyebrow, title, meta, lead, children }: Props) {
  return (
    <article className={`section ${styles.page}`}>
      <div className={styles.column}>
        <header className={styles.head}>
          {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
          <h1>{title}</h1>
          {meta && <p className={styles.meta}>{meta}</p>}
          {lead && <p className={styles.lead}>{lead}</p>}
        </header>
        <div className={styles.prose}>{children}</div>
      </div>
    </article>
  );
}
