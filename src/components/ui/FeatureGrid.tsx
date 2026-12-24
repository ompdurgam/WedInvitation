/** Three-column grid of icon cards ("what's included" on the product pages). */
export function FeatureGrid({ items }: { items: { icon: React.ReactNode; title: string; text: string }[] }) {
  return (
    <div className="grid-3">
      {items.map((f) => (
        <div className="card card-lift" key={f.title}>
          <div className="icon-badge">{f.icon}</div>
          <h3 style={{ fontSize: "1.3rem" }}>{f.title}</h3>
          <p>{f.text}</p>
        </div>
      ))}
    </div>
  );
}
