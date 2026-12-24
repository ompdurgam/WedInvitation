export type FaqItem = { q: string; a: string };

export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div className="faq">
      {items.map((it) => (
        <details key={it.q}>
          <summary>{it.q}</summary>
          <p>{it.a}</p>
        </details>
      ))}
    </div>
  );
}

/** The standard "FAQ · Good questions" section used on the product pages. */
export function FaqSection({ items }: { items: FaqItem[] }) {
  return (
    <section className="section">
      <div className="wrap" style={{ maxWidth: "48rem" }}>
        <div className="center section-head">
          <p className="eyebrow">FAQ</p>
          <h2>Good questions</h2>
        </div>
        <Faq items={items} />
      </div>
    </section>
  );
}
