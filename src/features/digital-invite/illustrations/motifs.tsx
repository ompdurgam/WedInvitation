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
  | "royal"
  | "kalash"
  | "diya"
  | "paisley"
  | "crescent"
  | "ikonkar"
  | "doves"
  | "lotus"
  | "stars";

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

const GOLD = "#c9a24a";

const Kalash = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Leaf x={0} y={-12} r={-155} s={0.75} fill="#5b7a2a" />
    <Leaf x={0} y={-12} r={-115} s={0.75} fill="#6f8f34" />
    <Leaf x={0} y={-12} r={-65} s={0.75} fill="#6f8f34" />
    <Leaf x={0} y={-12} r={-25} s={0.75} fill="#5b7a2a" />
    <ellipse cy="-20" rx="8" ry="9" fill="#8a4b14" />
    <path d="M-16-6C-23 7-18 23 0 24C18 23 23 7 16-6Z" fill={GOLD} stroke="currentColor" strokeWidth=".9" />
    <rect x="-9" y="-13" width="18" height="7" rx="2" fill={GOLD} stroke="currentColor" strokeWidth=".8" />
    <path d="M-17 5H17" stroke="#b9480f" strokeWidth="2.2" />
    <circle cy="13" r="2.4" fill="#b9480f" />
  </g>
);

const Diya = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cy="-10" r="11" fill="#ffd27a" opacity=".35" />
    <path d="M0-2C-5-8-2-15 0-20C2-15 5-8 0-2Z" fill="#f59f00" />
    <path d="M0-4C-2-8-1-11 0-13C1-11 2-8 0-4Z" fill="#fff3b0" />
    <path d="M-15 0C-13 10 13 10 15 0Z" fill={GOLD} stroke="currentColor" strokeWidth=".9" />
    <path d="M12 0L19-4" stroke="currentColor" strokeWidth=".9" />
  </g>
);

const Paisley = ({ x, y, r = 0, s = 1, fill = W1 }: { x: number; y: number; r?: number; s?: number; fill?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} stroke="currentColor" strokeWidth=".9">
    <path d="M0 0C-12-1-16-17-7-25C0-31 11-28 10-19C9-13 3-13 2-17" fill={fill} />
    <path d="M-1-5C-8-6-10-15-5-20" fill="none" strokeOpacity=".6" />
    <circle cx="-4" cy="-13" r="2" fill="currentColor" fillOpacity=".6" stroke="none" />
  </g>
);

const Crescent = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M5-14A14 14 0 1 0 5 14A11 11 0 1 1 5-14Z" fill={GOLD} />
    <path d="M10-3L11.2 0.6L15 0.6L12 2.8L13.1 6.4L10 4.2L6.9 6.4L8 2.8L5 0.6L8.8 0.6Z" fill={GOLD} />
  </g>
);

const Lantern = ({ x, y, len, s = 1 }: { x: number; y: number; len: number; s?: number }) => (
  <g>
    <path d={`M${x} ${y}V${y + len}`} stroke="currentColor" strokeOpacity=".5" strokeWidth=".8" />
    <g transform={`translate(${x} ${y + len}) scale(${s})`} stroke="currentColor" strokeWidth=".9">
      <path d="M0 0C4 2 6 5 6 7H-6C-6 5-4 2 0 0Z" fill={GOLD} />
      <path d="M-7 7H7L8 22C4 25-4 25-8 22Z" fill="#ffd27a" fillOpacity=".55" />
      <path d="M-3 7L-4 23M3 7L4 23" strokeOpacity=".6" />
      <path d="M-4 25H4L0 31Z" fill={GOLD} />
    </g>
  </g>
);

const Dove = ({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} fill="#ffffff" stroke="currentColor" strokeWidth=".9" strokeLinejoin="round">
    <path d="M-14 2C-8 8 8 8 14 2L22-2L14 0C10-4 4-4 0-2C-4-6-10-6-14 2Z" />
    <path d="M-2-2C2-14 10-18 18-18C14-12 10-6 4-1Z" />
    <circle cx="-12" cy="-1" r="4.5" />
    <path d="M-16-1L-21 1L-16 2" fill={GOLD} />
  </g>
);

const Lotus = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke="currentColor" strokeWidth=".8">
    {[-62, 62, -34, 34, 0].map((a) => (
      <path key={a} d="M0 0C-6-9-6-18 0-25C6-18 6-9 0 0Z" transform={`rotate(${a})`} fill={a === 0 ? W3 : W1} />
    ))}
    <path d="M-16 2H16" strokeOpacity=".5" />
  </g>
);

const Star = ({ x, y, s = 1, fill = "currentColor" }: { x: number; y: number; s?: number; fill?: string }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0-10L2.4-2.4L10 0L2.4 2.4L0 10L-2.4 2.4L-10 0L-2.4-2.4Z" fill={fill} />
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
  kalash: {
    corner: (
      <>
        {[12, 28, 44, 60, 76, 92, 108].map((x) => <Marigold key={`t${x}`} x={x} y={8} s={0.5} />)}
        {[24, 40, 56, 72].map((y) => <Marigold key={`l${y}`} x={8} y={y} s={0.5} />)}
        <Kalash x={46} y={66} s={1.05} />
      </>
    ),
    divider: (
      <Rule gap={26}>
        <Kalash x={120} y={24} s={0.62} />
      </Rule>
    ),
  },

  diya: {
    corner: (
      <>
        <g fill="none" stroke="currentColor" strokeOpacity=".45" strokeWidth=".9">
          <path d="M4 60C30 60 60 30 60 4" strokeDasharray="1 4" strokeLinecap="round" />
          <path d="M4 84C44 84 84 44 84 4" strokeDasharray="1 4" strokeLinecap="round" />
        </g>
        <Diya x={30} y={36} s={1.1} />
        <Diya x={66} y={70} s={0.8} />
      </>
    ),
    divider: (
      <Rule gap={44}>
        <Diya x={96} y={26} s={0.6} />
        <Diya x={120} y={26} s={0.8} />
        <Diya x={144} y={26} s={0.6} />
      </Rule>
    ),
  },

  paisley: {
    corner: (
      <>
        <path d="M4 100C20 60 60 20 100 4" fill="none" stroke="currentColor" strokeOpacity=".4" strokeDasharray="2 4" />
        <Paisley x={34} y={58} r={20} s={1.3} />
        <Paisley x={70} y={26} r={-40} s={0.9} fill={W3} />
        <Paisley x={20} y={98} r={60} s={0.8} fill={W2} />
      </>
    ),
    divider: (
      <Rule gap={40}>
        <Paisley x={106} y={28} r={-80} s={0.7} />
        <Paisley x={134} y={28} r={80} s={0.7} />
        <circle cx="120" cy="20" r="3" fill="currentColor" />
      </Rule>
    ),
  },

  crescent: {
    corner: (
      <>
        <g fill="none" stroke="currentColor" strokeOpacity=".5" strokeWidth=".9">
          <path d="M4 4H116M4 4V116" strokeOpacity=".3" />
          <rect x="12" y="12" width="26" height="26" />
          <rect x="12" y="12" width="26" height="26" transform="rotate(45 25 25)" />
        </g>
        <Crescent x={22} y={25} s={0.6} />
        <Lantern x={62} y={4} len={22} />
        <Lantern x={92} y={4} len={40} s={0.8} />
      </>
    ),
    divider: (
      <Rule gap={24}>
        <Crescent x={118} y={20} s={0.7} />
      </Rule>
    ),
  },

  ikonkar: {
    corner: (
      <>
        <circle cx="36" cy="36" r="27" fill={W2} stroke="currentColor" strokeWidth="1" />
        <circle cx="36" cy="36" r="31" fill="none" stroke="currentColor" strokeOpacity=".4" strokeDasharray="2 3" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return <circle key={i} cx={r2(36 + Math.cos(a) * 37)} cy={r2(36 + Math.sin(a) * 37)} r="2.6" fill="#f59f00" />;
        })}
        <text x="36" y="46" textAnchor="middle" fontSize="28" fill="currentColor" fontFamily="'Raavi','Nirmala UI','Noto Sans Gurmukhi',serif">ੴ</text>
        <path d="M78 10C90 30 100 50 110 90" fill="none" stroke="currentColor" strokeOpacity=".35" />
      </>
    ),
    divider: (
      <Rule gap={22}>
        <text x="120" y="29" textAnchor="middle" fontSize="24" fill="currentColor" fontFamily="'Raavi','Nirmala UI','Noto Sans Gurmukhi',serif">ੴ</text>
      </Rule>
    ),
  },

  doves: {
    corner: (
      <>
        <path d="M6 110C10 70 40 30 96 12" fill="none" stroke="#6f8f34" strokeWidth="1.2" />
        {[20, 34, 48, 62, 76].map((t, i) => (
          <Leaf key={t} x={r2(6 + t * 0.55)} y={r2(110 - t * 1.1)} r={i % 2 ? -40 : -130} s={0.7} fill="#9cb86a" />
        ))}
        <Dove x={64} y={40} s={1.2} />
      </>
    ),
    divider: (
      <Rule gap={40}>
        <Dove x={102} y={24} s={0.7} />
        <Dove x={138} y={24} s={0.7} flip />
        <Heart x={120} y={16} s={1.2} />
      </Rule>
    ),
  },

  lotus: {
    corner: (
      <>
        <g fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth=".9">
          <path d="M4 100H60M10 108H70M16 116H64" />
        </g>
        <ellipse cx="74" cy="98" rx="20" ry="5" fill="#7a9a5a" opacity=".55" />
        <Lotus x={34} y={96} s={1.4} />
        <Lotus x={84} y={60} s={0.7} />
        <Heart x={20} y={30} s={0.8} />
      </>
    ),
    divider: (
      <Rule gap={30}>
        <Lotus x={120} y={30} s={0.9} />
      </Rule>
    ),
  },

  stars: {
    corner: (
      <>
        <g fill="none" stroke="currentColor" strokeOpacity=".45" strokeWidth=".7">
          <path d="M30 4V30M70 4V52M100 4V22" />
          <path d="M14 70L38 84L60 76L74 98" strokeDasharray="2 3" />
        </g>
        <path d="M36 30A12 12 0 1 0 36 54A9.5 9.5 0 1 1 36 30Z" transform="translate(-6 0)" fill={W1} stroke="currentColor" strokeWidth=".9" />
        <Star x={70} y={58} s={0.75} fill={W3} />
        <Star x={100} y={27} s={0.55} />
        {[[14, 70], [38, 84], [60, 76], [74, 98]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" fill="currentColor" />)}
        <Star x={10} y={16} s={0.35} />
        <Star x={52} y={18} s={0.3} />
      </>
    ),
    divider: (
      <Rule gap={30}>
        <Star x={120} y={20} s={1.2} fill={W3} />
        <Star x={98} y={14} s={0.45} />
        <Star x={142} y={26} s={0.45} />
      </Rule>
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
