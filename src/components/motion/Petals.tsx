import type { CSSProperties } from "react";

/** Fixed, deterministic petal positions, so server and client render the same markup. */
const PETALS = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  delay: -((i * 1.9) % 14),
  duration: 11 + ((i * 7) % 7),
  size: 9 + ((i * 5) % 9),
  drift: (i % 2 ? 1 : -1) * (30 + ((i * 13) % 50)),
  spin: (i % 3 ? 1 : -1) * (180 + ((i * 41) % 260)),
}));

/**
 * Drifting petals for heroes and invitation covers. Pure CSS animation, no JavaScript.
 * Colour comes from the `--petal` custom property on any ancestor.
 */
export function Petals({ count = 12, className }: { count?: number; className?: string }) {
  return (
    <div className={`petals ${className ?? ""}`} aria-hidden>
      {PETALS.slice(0, count).map((p, i) => (
        <span
          key={i}
          style={
            {
              "--l": `${p.left}%`,
              "--delay": `${p.delay}s`,
              "--d": `${p.duration}s`,
              "--s": `${p.size}px`,
              "--x": `${p.drift}px`,
              "--r": `${p.spin}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
