/** Line icons for the digital invitation (stroke = currentColor). */
const base = { viewBox: "0 0 48 48", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const Icon = {
  pin: () => <svg {...base} aria-hidden><path d="M24 44s14-13 14-24a14 14 0 1 0-28 0c0 11 14 24 14 24Z" /><circle cx="24" cy="20" r="5" /></svg>,
  dress: () => <svg {...base} aria-hidden><path d="M18 4h12M19 4l-3 10 4 4-8 26h24l-8-26 4-4-3-10" /><path d="M20 18h8" /></svg>,
  bus: () => <svg {...base} aria-hidden><rect x="8" y="8" width="32" height="28" rx="5" /><path d="M8 22h32M14 36v4M34 36v4" /><circle cx="15" cy="29" r="2" /><circle cx="33" cy="29" r="2" /></svg>,
  hotel: () => <svg {...base} aria-hidden><path d="M6 40V12l18-6 18 6v28M6 40h36" /><path d="M14 18h4M22 18h4M30 18h4M14 26h4M22 26h4M30 26h4M20 40v-7h8v7" /></svg>,
  envelope: () => <svg {...base} aria-hidden><rect x="5" y="11" width="38" height="26" rx="3" /><path d="m5 13 19 14 19-14" /><path d="M24 22c-2-3-6-1-4 2l4 3 4-3c2-3-2-5-4-2Z" fill="currentColor" /></svg>,
  gift: () => <svg {...base} aria-hidden><rect x="7" y="18" width="34" height="8" /><path d="M10 26v16h28V26M24 18v24M24 18c-3-7-11-8-10-2 1 3 6 2 10 2Zm0 0c3-7 11-8 10-2-1 3-6 2-10 2Z" /></svg>,
  camera: () => <svg {...base} aria-hidden><path d="M6 16h8l3-5h14l3 5h8v22H6Z" /><circle cx="24" cy="26" r="7" /></svg>,
  ceremony: () => <svg {...base} aria-hidden><path d="M8 42V22l16-12 16 12v20M18 42V30a6 6 0 0 1 12 0v12M24 4v6M21 7h6" /></svg>,
  cocktail: () => <svg {...base} aria-hidden><path d="M10 8h28L24 24Zm14 16v16m-8 0h16" /><circle cx="33" cy="12" r="3" /></svg>,
  dinner: () => <svg {...base} aria-hidden><circle cx="24" cy="26" r="12" /><circle cx="24" cy="26" r="7" /><path d="M6 10v10a3 3 0 0 0 3 3v17M42 10c-3 2-4 6-4 12h4v18" /></svg>,
  party: () => <svg {...base} aria-hidden><path d="M8 40 18 14l16 16Z" /><path d="m28 10 2-4M36 14l4-2M34 22h5M24 8V4M38 30l3 3" /></svg>,
  rings: () => <svg {...base} viewBox="0 0 64 44" aria-hidden><circle cx="24" cy="26" r="13" /><circle cx="40" cy="26" r="13" /><path d="m40 13 3-4-3-4-3 4Z" fill="currentColor" /></svg>,
};

/** A loose botanical sprig used as a corner decoration. */
export function Sprig({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 160 120" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
      <path d="M150 110C120 90 90 70 40 60" />
      {[[120, 92, -30], [100, 80, -40], [80, 72, -35], [60, 64, -45], [110, 86, 40], [90, 76, 35], [70, 68, 30]].map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx="12" ry="5" transform={`rotate(${r} ${x} ${y})`} fill="currentColor" fillOpacity=".25" />
      ))}
      <g transform="translate(36 58)">
        {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} rx="6" ry="12" transform={`rotate(${a}) translate(0 -10)`} fill="currentColor" fillOpacity=".35" />)}
        <circle r="4" fill="currentColor" />
      </g>
    </svg>
  );
}
