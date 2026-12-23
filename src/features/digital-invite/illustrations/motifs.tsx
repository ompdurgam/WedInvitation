/**
 * Original SVG illustrations for the invitation designs.
 *
 * Every motif has two pieces:
 *  - Corner:  drawn for the top-left corner (viewBox 0 0 120 120); CSS mirrors it for the other corners.
 *  - Divider: a horizontal ornament (viewBox 0 0 240 40) placed between sections.
 *
 * Colours come from the design's CSS variables (currentColor = --accent, plus --wash1..3),
 * so each colour variant recolours the artwork automatically.
 */
import type { ReactNode } from "react";

export type MotifName =
  | "florals"
  | "botanical"
  | "pine"
  | "flourish"
  | "bow"
  | "deco"
  | "kraft"
  | "waves"
  | "travel"
  | "marigold"
  | "royal";

type Motif = { corner: ReactNode; divider: ReactNode };

/** Round trig results so server and browser render identical numbers (avoids hydration mismatches). */
const r2 = (n: number) => Math.round(n * 100) / 100;

const W1 = "var(--wash1)";
const W2 = "var(--wash2)";
const W3 = "var(--wash3)";

// ---------- small building blocks ----------
const Leaf = ({ x, y, r, s = 1, fill = W3 }: { x: number; y: number; r: number; s?: number; fill?: string }) => (
  <path
    d="M0 0C6-7 18-7 24 0C18 7 6 7 0 0Z"
    transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}
    fill={fill}
    stroke="currentColor"
    strokeOpacity=".45"
    strokeWidth=".8"
  />
);

const Rose = ({ x, y, s = 1, fill = W1 }: { x: number; y: number; s?: number; fill?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r="15" fill={fill} />
    <path
      d="M1-1a3 3 0 1 1 3 3a6.5 6.5 0 1 1-8-5.5a10 10 0 1 1 13.5 9"
      fill="none"
      stroke="currentColor"
      strokeOpacity=".55"
      strokeWidth="1.1"
      strokeLinecap="round"
    />
  </g>
);

const Marigold = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({ length: 12 }, (_, i) => (
      <circle key={i} cx={r2(Math.cos((i * Math.PI) / 6) * 6)} cy={r2(Math.sin((i * Math.PI) / 6) * 6)} r="3.6" fill="#f0a020" />
    ))}
    {Array.from({ length: 8 }, (_, i) => (
      <circle key={i} cx={r2(Math.cos((i * Math.PI) / 4) * 3)} cy={r2(Math.sin((i * Math.PI) / 4) * 3)} r="2.6" fill="#e8741a" />
    ))}
    <circle r="1.8" fill="#b9480f" />
  </g>
);

const Snowflake = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity=".6">
    {[0, 60, 120].map((a) => (
      <g key={a} transform={`rotate(${a})`}>
        <path d="M0-7V7M-2-5L0-3L2-5M-2 5L0 3L2 5" fill="none" />
      </g>
    ))}
  </g>
);

const Heart = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path
    d="M0 3C-6-2-4-7 0-4C4-7 6-2 0 3Z"
    transform={`translate(${x} ${y}) scale(${s})`}
    fill="currentColor"
    fillOpacity=".6"
  />
);

/** Line + centre ornament + line, the shared divider layout. */
const Rule = ({ children, gap = 34 }: { children: ReactNode; gap?: number }) => (
  <>
    <path d={`M10 20H${120 - gap}M${120 + gap} 20H230`} stroke="currentColor" strokeOpacity=".5" strokeWidth=".8" />
    <circle cx="10" cy="20" r="1.6" fill="currentColor" />
    <circle cx="230" cy="20" r="1.6" fill="currentColor" />
    {children}
  </>
);

// ---------- motifs ----------
export const MOTIFS: Record<MotifName, Motif> = {
  florals: {
    corner: (
      <>
        <Leaf x={40} y={40} r={20} s={1.6} />
        <Leaf x={30} y={48} r={75} s={1.5} />
        <Leaf x={64} y={14} r={-10} s={1.3} />
        <Leaf x={14} y={60} r={95} s={1.2} fill={W2} />
        <Leaf x={78} y={20} r={15} s={1.1} fill={W2} />
        <Rose x={30} y={28} s={1.25} />
        <Rose x={66} y={16} s={0.8} fill={W2} />
        <Rose x={16} y={64} s={0.75} fill={W2} />
        <circle cx="92" cy="12" r="3" fill={W1} />
        <circle cx="10" cy="92" r="3" fill={W1} />
        <circle cx="50" cy="50" r="2.4" fill="currentColor" fillOpacity=".5" />
      </>
    ),
    divider: (
      <Rule gap={40}>
        <Leaf x={96} y={20} r={-15} s={0.9} />
        <Leaf x={144} y={20} r={195} s={0.9} />
        <Rose x={120} y={20} s={0.75} />
      </Rule>
    ),
  },

  botanical: {
    corner: (
      <g fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round">
        <path d="M4 116C14 70 40 30 110 6" />
        {[
          [24, 70, -60], [34, 52, -50], [48, 36, -38], [66, 23, -25], [86, 13, -15],
          [20, 84, 40], [30, 64, 30], [44, 46, 20], [60, 31, 8], [80, 19, 0],
        ].map(([x, y, r], i) => (
          <path key={i} d="M0 0C5-6 15-6 20 0C15 6 5 6 0 0ZM0 0H17" transform={`translate(${x} ${y}) rotate(${r})`} />
        ))}
        <circle cx="110" cy="6" r="2" fill="currentColor" />
      </g>
    ),
    divider: (
      <g fill="none" stroke="currentColor" strokeWidth=".9" strokeLinecap="round">
        <path d="M20 22C70 10 170 10 220 22" />
        {[60, 90, 150, 180].map((x, i) => (
          <path key={x} d="M0 0C4-5 12-5 16 0C12 5 4 5 0 0Z" transform={`translate(${x} 15) rotate(${i < 2 ? -20 : 200 - 180})`} />
        ))}
        <circle cx="120" cy="14" r="3" />
      </g>
    ),
  },

  pine: {
    corner: (
      <>
        <g stroke={W3} strokeWidth="1.6" strokeLinecap="round">
          <path d="M0 40L80 0" stroke="currentColor" strokeOpacity=".7" strokeWidth="1.4" />
          {Array.from({ length: 11 }, (_, i) => {
            const x = 6 + i * 7;
            const y = 37 - i * 3.5;
            return <path key={i} d={`M${x} ${y}l-4-9M${x} ${y}l6 7`} />;
          })}
          <path d="M0 70L40 0" stroke="currentColor" strokeOpacity=".7" strokeWidth="1.4" />
          {Array.from({ length: 7 }, (_, i) => {
            const x = 4 + i * 5;
            const y = 63 - i * 9;
            return <path key={i} d={`M${x} ${y}l-8-3M${x} ${y}l7 4`} />;
          })}
        </g>
        {[[34, 26], [39, 30], [30, 32], [18, 44], [22, 49]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3.4" fill="currentColor" />
        ))}
        <Snowflake x={70} y={40} />
        <Snowflake x={45} y={70} s={0.8} />
        <Snowflake x={96} y={20} s={0.7} />
      </>
    ),
    divider: (
      <Rule>
        <Snowflake x={120} y={20} s={1.2} />
        <Snowflake x={98} y={20} s={0.6} />
        <Snowflake x={142} y={20} s={0.6} />
      </Rule>
    ),
  },

  flourish: {
    corner: (
      <g fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round">
        <path d="M6 114V30C6 16 16 6 30 6H114" />
        <path d="M12 108V34C12 22 22 12 34 12H108" strokeOpacity=".45" />
        <path d="M18 60C18 36 36 18 60 18C46 22 34 34 30 48C27 58 36 64 42 58C47 53 42 46 37 49" />
        <path d="M60 18C74 18 82 26 78 34C75 40 68 37 70 32" />
        <path d="M18 60C18 74 26 82 34 78C40 75 37 68 32 70" />
        <circle cx="30" cy="30" r="3" fill="currentColor" />
      </g>
    ),
    divider: (
      <g fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round">
        <path d="M120 20C110 6 92 8 92 18C92 26 102 26 102 20M120 20C130 6 148 8 148 18C148 26 138 26 138 20" />
        <path d="M120 20C110 34 92 32 92 22M120 20C130 34 148 32 148 22" strokeOpacity=".5" />
        <path d="M20 20H84M156 20H220" strokeOpacity=".6" />
        <circle cx="120" cy="20" r="2.4" fill="currentColor" />
      </g>
    ),
  },

  bow: {
    corner: (
      <>
        <g fill={W1} stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round">
          <path d="M50 34C30 14 14 20 18 34C22 46 40 42 50 34Z" />
          <path d="M50 34C70 14 86 20 82 34C78 46 60 42 50 34Z" />
          <path d="M46 36C40 56 30 70 20 80L30 78L28 88C40 74 48 56 50 38Z" fill={W2} />
          <path d="M54 36C58 56 66 70 76 80L66 79L68 89C58 74 52 56 50 38Z" fill={W2} />
          <ellipse cx="50" cy="35" rx="6" ry="5" fill="currentColor" fillOpacity=".7" />
        </g>
        <g fill="none" stroke="currentColor" strokeOpacity=".5">
          <path d="M26 30C30 28 36 30 40 33M74 30C70 28 64 30 60 33" />
        </g>
        <Heart x={96} y={18} s={1.2} />
        <Heart x={14} y={100} />
        <Heart x={84} y={50} s={0.8} />
      </>
    ),
    divider: (
      <Rule gap={30}>
        <g fill={W1} stroke="currentColor" strokeWidth="1">
          <path d="M120 20C108 8 98 12 100 20C102 27 112 25 120 20Z" />
          <path d="M120 20C132 8 142 12 140 20C138 27 128 25 120 20Z" />
          <path d="M118 21L110 34L114 33L114 37L120 22ZM122 21L130 34L126 33L126 37L120 22Z" fill={W2} />
          <circle cx="120" cy="20" r="3" fill="currentColor" />
        </g>
      </Rule>
    ),
  },

  deco: {
    corner: (
      <g fill="none" stroke="currentColor" strokeWidth="1">
        {[22, 38, 54].map((r) => (
          <path key={r} d={`M0 ${r}A${r} ${r} 0 0 0 ${r} 0`} />
        ))}
        {Array.from({ length: 7 }, (_, i) => {
          const a = (i + 0.5) * (Math.PI / 2 / 7);
          return <path key={i} d={`M0 0L${(Math.cos(a) * 54).toFixed(1)} ${(Math.sin(a) * 54).toFixed(1)}`} strokeOpacity=".6" />;
        })}
        <path d="M0 70H8V62H16V54M70 0V8H62V16H54" />
        <path d="M0 84H70M84 0V70" strokeOpacity=".5" />
        <path d="M70 84V112M84 70H112" strokeOpacity=".5" />
        <path d="M66 80L70 84L74 80L70 76ZM80 66L84 70L88 66L84 62Z" fill="currentColor" />
      </g>
    ),
    divider: (
      <g fill="none" stroke="currentColor" strokeWidth="1">
        <path d="M20 20H96M144 20H220M30 25H96M144 25H210" strokeOpacity=".6" />
        <path d="M100 30A20 20 0 0 1 140 30" />
        <path d="M108 30A12 12 0 0 1 132 30" />
        {[-60, -30, 0, 30, 60].map((d) => (
          <path key={d} d="M120 30V12" transform={`rotate(${d} 120 30)`} strokeOpacity=".6" />
        ))}
        <path d="M116 30L120 26L124 30Z" fill="currentColor" />
      </g>
    ),
  },

  kraft: {
    corner: (
      <>
        <Leaf x={20} y={30} r={-35} s={1.5} fill={W2} />
        <Leaf x={26} y={34} r={10} s={1.5} fill={W3} />
        <Leaf x={22} y={40} r={55} s={1.4} fill={W2} />
        <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
          <path d="M8 80L70 10" />
          <path d="M28 52C20 46 22 38 30 40C38 42 36 52 28 52C40 58 46 52 42 46" />
          <path d="M28 52C34 64 30 80 22 92M30 54C42 62 50 74 52 88" strokeDasharray="3 2" />
        </g>
        <g transform="translate(62 70) rotate(-18)">
          <path d="M0 0H30L38 9L30 18H0Z" fill={W1} stroke="currentColor" strokeWidth="1" />
          <circle cx="29" cy="9" r="2" fill="none" stroke="currentColor" />
          <path d="M5 7H20M5 11H16" stroke="currentColor" strokeOpacity=".5" />
        </g>
      </>
    ),
    divider: (
      <g fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round">
        <path d="M20 22C60 14 90 28 120 20C150 12 180 28 220 20" strokeDasharray="4 3" />
        <path d="M120 20C112 10 104 14 110 20C116 26 120 20 120 20C128 10 136 14 130 20C124 26 120 20 120 20" />
        <path d="M120 20L114 32M120 20L126 32" />
      </g>
    ),
  },

  waves: {
    corner: (
      <>
        <g fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round">
          {[18, 32, 46].map((y, i) => (
            <path key={y} d={`M0 ${y}c10-8 20 8 30 0s20 8 30 0s20 8 30 0`} strokeOpacity={1 - i * 0.25} />
          ))}
        </g>
        <g transform="translate(28 80)">
          <path d="M-18 10A18 18 0 0 1 18 10Z" fill={W1} stroke="currentColor" strokeWidth="1" />
          {[-60, -30, 0, 30, 60].map((a) => (
            <path key={a} d="M0 10V-6" transform={`rotate(${a} 0 10)`} stroke="currentColor" strokeOpacity=".6" />
          ))}
          <path d="M-5 10H5L3 15H-3Z" fill={W2} stroke="currentColor" strokeWidth=".8" />
        </g>
        <path
          d="M78 76L81 84L90 84L83 89L86 98L78 92L70 98L73 89L66 84L75 84Z"
          fill={W2}
          stroke="currentColor"
          strokeWidth=".9"
          strokeLinejoin="round"
        />
        <circle cx="58" cy="100" r="2" fill="currentColor" fillOpacity=".4" />
        <circle cx="100" cy="64" r="1.6" fill="currentColor" fillOpacity=".4" />
      </>
    ),
    divider: (
      <g fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round">
        <path d="M10 20c10-8 20 8 30 0s20 8 30 0s20 8 30 0M140 20c10-8 20 8 30 0s20 8 30 0s20 8 30 0" />
        <path d="M108 26A12 12 0 0 1 132 26Z" fill={W1} />
        {[-50, -25, 0, 25, 50].map((a) => (
          <path key={a} d="M120 26V16" transform={`rotate(${a} 120 26)`} strokeOpacity=".6" />
        ))}
      </g>
    ),
  },

  travel: {
    corner: (
      <>
        <g fill="none" stroke="currentColor" strokeWidth="1">
          <circle cx="30" cy="30" r="22" fill={W1} />
          <ellipse cx="30" cy="30" rx="10" ry="22" />
          <path d="M8 30H52M12 18H48M12 42H48" strokeOpacity=".6" />
        </g>
        <path d="M54 46C70 60 70 80 96 84" fill="none" stroke="currentColor" strokeDasharray="3 4" strokeWidth="1.2" />
        <g transform="translate(100 84) rotate(-20)">
          <path d="M-12-6L14 0L-12 6L-7 0Z" fill={W2} stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
          <path d="M-7 0H14" stroke="currentColor" strokeWidth=".8" />
        </g>
        <g transform="translate(86 22)" stroke="currentColor" fill="none">
          <circle r="9" strokeOpacity=".6" />
          <path d="M0-12V12M-12 0H12" strokeOpacity=".4" />
          <path d="M0-8L2.5 0L0 8L-2.5 0Z" fill="currentColor" />
        </g>
      </>
    ),
    divider: (
      <g fill="none" stroke="currentColor" strokeWidth="1.1">
        <path d="M20 26C60 6 120 34 196 16" strokeDasharray="3 4" />
        <g transform="translate(206 14) rotate(-14)">
          <path d="M-10-5L12 0L-10 5L-6 0Z" fill={W2} strokeLinejoin="round" />
        </g>
        <circle cx="20" cy="26" r="3" fill="currentColor" />
      </g>
    ),
  },

  marigold: {
    corner: (
      <>
        <path d="M0 6C30 20 70 20 120 6" fill="none" stroke="#5b7a2a" strokeWidth="1.2" />
        {[16, 34, 52, 70, 88, 106].map((x, i) => (
          <g key={x}>
            <path d={`M${x} ${r2(12 + Math.sin(i) * 2)}V${30 + (i % 2) * 22}`} stroke="currentColor" strokeOpacity=".5" />
            {Array.from({ length: 2 + (i % 2) }, (_, j) => (
              <Marigold key={j} x={x} y={22 + j * 12 + (i % 2) * 4} s={0.85} />
            ))}
          </g>
        ))}
        {[8, 28, 48, 68, 88].map((x, i) => (
          <path key={x} d="M0 0C4 6 4 14 0 20C-4 14-4 6 0 0Z" transform={`translate(${x + 8} ${r2(10 + Math.sin(i) * 2)})`} fill="#4f7a2a" />
        ))}
        <g transform="translate(14 96)">
          <path d="M-12 0C-10 8 10 8 12 0Z" fill="#c56a1f" stroke="currentColor" strokeWidth=".8" />
          <path d="M0-14C4-8 3-3 0 0C-3-3-4-8 0-14Z" fill="#f6b52a" />
        </g>
      </>
    ),
    divider: (
      <>
        <path d="M20 14C80 30 160 30 220 14" fill="none" stroke="#5b7a2a" strokeWidth="1" />
        {[40, 80, 120, 160, 200].map((x) => (
          <Marigold key={x} x={x} y={x === 120 ? 22 : 20} s={x === 120 ? 1 : 0.7} />
        ))}
      </>
    ),
  },

  royal: {
    corner: (
      <g fill="none" stroke="currentColor" strokeWidth="1.1">
        <path d="M4 116V24C4 12 12 4 24 4H116" />
        <path d="M10 116V28C10 18 18 10 28 10H116" strokeOpacity=".45" />
        <path d="M16 116V40C16 26 26 16 40 16" strokeDasharray="2 3" strokeOpacity=".6" />
        <g transform="translate(24 24)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={a} d="M0 0C3-4 3-9 0-12C-3-9-3-4 0 0Z" transform={`rotate(${a})`} fill={W1} />
          ))}
          <circle r="2.6" fill="currentColor" />
        </g>
        <path d="M70 10V34" strokeOpacity=".6" />
        <path d="M60 34H80L76 44C74 48 66 48 64 44Z" fill={W2} />
        <path d="M70 34C72 30 72 27 70 24C68 27 68 30 70 34Z" fill="#f1b234" stroke="none" />
        <path d="M70 48L70 56M66 56H74" strokeOpacity=".7" />
        <path d="M40 70C40 56 56 50 62 60C66 68 56 74 52 68" />
        <path d="M30 96C24 84 30 72 40 74" strokeOpacity=".6" />
      </g>
    ),
    divider: (
      <g fill="none" stroke="currentColor" strokeWidth="1">
        <path d="M20 20H92M148 20H220" strokeOpacity=".6" />
        <path d="M96 30C96 18 104 10 112 8C116 4 120 2 120 2C120 2 124 4 128 8C136 10 144 18 144 30Z" fill={W1} />
        <path d="M104 30C104 22 110 16 120 14C130 16 136 22 136 30" strokeOpacity=".6" />
        <path d="M120 2V-4" />
        <path d="M88 20L92 16L96 20L92 24ZM144 20L148 16L152 20L148 24Z" fill="currentColor" />
      </g>
    ),
  },
};

export function ArtCorner({ motif, className }: { motif: MotifName; className?: string }) {
  return (
    <svg className={`art-corner ${className ?? ""}`} viewBox="0 0 120 120" aria-hidden>
      {MOTIFS[motif].corner}
    </svg>
  );
}

export function ArtDivider({ motif, className }: { motif: MotifName; className?: string }) {
  return (
    <svg className={`art-divider ${className ?? ""}`} viewBox="0 -6 240 46" aria-hidden>
      {MOTIFS[motif].divider}
    </svg>
  );
}
