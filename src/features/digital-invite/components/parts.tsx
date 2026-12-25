"use client";

import { useEffect, useRef, useState } from "react";
import { useMounted } from "@/hooks/useMounted";
import type { Opening } from "../designs/types";

/** true once the element has scrolled into view (fires once). */
function useInView<T extends Element>(threshold = 0.15) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setInView(true);
        io.disconnect();
      }
    }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

/** Fades and lifts its children in the first time they scroll into view. */
export function Reveal({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  return <div ref={ref} className={`reveal ${inView ? "in" : ""} ${className}`}>{children}</div>;
}

/** Text whose letters un-blur one after another when scrolled into view. */
export function BlurText({ text, className = "" }: { text: string; className?: string }) {
  const [ref, inView] = useInView<HTMLParagraphElement>(0.4);
  const words = text.split(" ");
  const starts = words.map((_, w) => words.slice(0, w).join("").length);
  return (
    <p ref={ref} className={`blur-text ${inView ? "in" : ""} ${className}`}>
      <span className="sr-only">{text}</span>
      {words.map((word, w) => (
        <span key={w} aria-hidden className="word">
          {[...word].map((ch, c) => (
            <span key={c} className="ch" style={{ transitionDelay: `${(starts[w] + c) * 35}ms` }}>{ch}</span>
          ))}
        </span>
      ))}
    </p>
  );
}

const UNITS = [[864e5, "Days"], [36e5, "Hours"], [6e4, "Min"], [1e3, "Sec"]] as const;

export function Countdown({ target }: { target: string }) {
  const mounted = useMounted();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const left = Math.max(0, new Date(target).getTime() - now);
  return (
    <div className="countdown" aria-label="Countdown to the wedding">
      {UNITS.map(([ms, label], i) => {
        const v = Math.floor((i === 0 ? left : left % UNITS[i - 1][0]) / ms);
        return <div key={label}><b>{mounted ? v : "–"}</b><small>{label}</small></div>;
      })}
    </div>
  );
}

export function Carousel({ children }: { children: React.ReactNode[] }) {
  const [i, setI] = useState(0);
  const touchX = useRef(0);
  const n = children.length;
  const go = (k: number) => setI(((k % n) + n) % n);

  return (
    <>
      <div
        className="carousel"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
        }}
      >
        <div className="track" style={{ transform: `translateX(-${i * 100}%)` }}>
          {children.map((c, k) => <div className="slide" key={k} aria-hidden={k !== i} inert={k !== i}>{c}</div>)}
        </div>
        <button type="button" className="arr prev" aria-label="Previous" onClick={() => go(i - 1)}>‹</button>
        <button type="button" className="arr next" aria-label="Next" onClick={() => go(i + 1)}>›</button>
      </div>
      <div className="dots" aria-hidden>{children.map((_, k) => <i key={k} className={k === i ? "on" : ""} />)}</div>
    </>
  );
}

/** Names and tap prompt, shared by the openers that show them on a paper plaque. */
function Plaque({ names, kicker }: { names: [string, string]; kicker?: string }) {
  return (
    <div className="op-plaque">
      {kicker && <small>{kicker}</small>}
      <b>{names[0]}</b>
      <i>&amp;</i>
      <b>{names[1]}</b>
    </div>
  );
}

/** Fixed petal positions (no randomness, so server and browser render the same). */
const PETALS = Array.from({ length: 18 }, (_, k) => ({
  "--x": `${(k * 37) % 100}%`,
  "--y": `${8 + ((k * 53) % 84)}%`,
  "--r": `${(k * 47) % 360}deg`,
  "--d": `${(k % 6) * 0.06}s`,
  "--s": `${0.7 + ((k * 29) % 50) / 100}`,
  "--dx": `${((k * 61) % 160) - 80}vw`,
} as React.CSSProperties));

/** The artwork of each opening; the screen around it is shared (see Opener). */
function OpenerArt({ kind, names, seal }: { kind: Opening; names: [string, string]; seal: string }) {
  switch (kind) {
    case "curtain":
      return (
        <>
          <span className="cur l" />
          <span className="cur r" />
          <span className="valance" />
          <Plaque names={names} kicker="Together with their families" />
        </>
      );
    case "doors":
      return (
        <>
          <span className="door l"><i className="knocker" /></span>
          <span className="door r"><i className="knocker" /></span>
          <span className="lintel" />
          <Plaque names={names} kicker="You are invited" />
          <div className="seal">{seal}</div>
        </>
      );
    case "scroll":
      return (
        <div className="scroll">
          <span className="rod top" />
          <div className="sheet">
            <small>A royal proclamation</small>
            <b>{names[0]}</b>
            <i>&amp;</i>
            <b>{names[1]}</b>
            <span className="sheet-rule" />
            <small>request the honour of your presence</small>
          </div>
          <span className="rod bot" />
        </div>
      );
    case "gatefold":
      return (
        <>
          <span className="flap t" />
          <span className="flap b" />
          <span className="band" />
          <div className="seal">{seal}</div>
          <div className="env-names">{names[0]} &amp; {names[1]}</div>
        </>
      );
    case "iris":
      return (
        <>
          <span className="glow" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <i key={k} className="spark" style={{ "--k": k } as React.CSSProperties} />)}
          <div className="ring"><span>{seal}</span></div>
          <div className="env-names">{names[0]}<br />&amp;<br />{names[1]}</div>
        </>
      );
    case "petals":
      return (
        <>
          {PETALS.map((p, k) => <i key={k} className="petal" style={p} />)}
          <Plaque names={names} kicker="With love and blessings" />
        </>
      );
    case "book":
      return (
        <>
          <span className="pages" />
          <div className="book-cover">
            <span className="spine" />
            <small>Our story begins</small>
            <b>{names[0]}</b>
            <i>&amp;</i>
            <b>{names[1]}</b>
            <span className="crest">{seal}</span>
          </div>
        </>
      );
    case "veil":
      return (
        <>
          <span className="lace" />
          <div className="env-names">{names[0]}<br />&amp;<br />{names[1]}</div>
        </>
      );
    case "diya":
      return (
        <>
          {[0, 1, 2, 3, 4, 5].map((k) => <i key={k} className="ember" style={{ "--k": k } as React.CSSProperties} />)}
          <div className="env-names">{names[0]}<br />&amp;<br />{names[1]}</div>
          <span className="light" />
          <div className="lamp"><span className="flame" /></div>
        </>
      );
    default:
      return (
        <>
          <div className="env-names">{names[0]}<br />&amp;<br />{names[1]}</div>
          {/* side and bottom folds */}
          <svg className="env-art" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <path d="M0 71 L50 55 L100 66" fill="none" stroke="var(--env-line)" strokeWidth=".25" vectorEffect="non-scaling-stroke" />
            <path d="M0 71 L50 55 L100 66 L100 100 L0 100Z" fill="rgba(255,255,255,.06)" />
          </svg>
          {/* top flap */}
          <svg className="env-top" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <path d="M0 0 H100 V39 L50 55 L0 35Z" fill="var(--env)" stroke="var(--env-line)" strokeWidth=".25" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="seal">{seal}</div>
        </>
      );
  }
}

const CTA: Record<Opening, string> = {
  envelope: "Tap here to open!",
  curtain: "Tap to raise the curtain",
  doors: "Tap to open the doors",
  scroll: "Tap to unroll",
  gatefold: "Tap to untie the ribbon",
  iris: "Tap to begin",
  petals: "Tap to shower the petals",
  book: "Tap to open the book",
  veil: "Tap to lift the veil",
  diya: "Tap to light the diya",
};

/** Full-screen opening over the invitation (envelope, curtains, doors…). Tap (or swipe) to open it. */
export function Opener({ kind, names, initials, onOpen }: { kind: Opening; names: [string, string]; initials: string; onOpen: () => void }) {
  const [state, setState] = useState<"closed" | "opening" | "gone">("closed");
  const startY = useRef<number | null>(null);

  const open = () => {
    if (state !== "closed") return;
    setState("opening");
    navigator.vibrate?.(25); // a soft tap on Android phones
    onOpen();
    setTimeout(() => setState("gone"), 2100);
  };

  useEffect(() => {
    document.body.style.overflow = state === "gone" ? "" : "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [state]);

  if (state === "gone") return null;

  return (
    <div className="env-screen">
      <button
        type="button"
        className={`opener op-${kind}${kind === "envelope" ? " envelope" : ""}${state === "opening" ? " opening" : ""}`}
        onClick={open}
        onPointerDown={(e) => (startY.current = e.clientY)}
        onPointerUp={(e) => { if (startY.current !== null && Math.abs(e.clientY - startY.current) > 30) open(); startY.current = null; }}
      >
        <OpenerArt kind={kind} names={names} seal={initials.replace("&", " & ").replace(/\s+/g, "")} />
        <div className="env-cta"><small>We have an announcement…</small><span>{CTA[kind]}</span></div>
      </button>
    </div>
  );
}

/** A soft looping chime generated with Web Audio, so no audio file is needed. */
export function useChime() {
  const ctx = useRef<AudioContext | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const [playing, setPlaying] = useState(false);

  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setPlaying(false);
  };

  const start = () => {
    if (timer.current) return;
    try {
      const ac = (ctx.current ??= new AudioContext());
      const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46];
      let k = 0;
      const play = () => {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = "sine";
        o.frequency.value = notes[k++ % notes.length];
        g.gain.setValueAtTime(0, ac.currentTime);
        g.gain.linearRampToValueAtTime(0.05, ac.currentTime + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 1.4);
        o.connect(g).connect(ac.destination);
        o.start();
        o.stop(ac.currentTime + 1.5);
      };
      play();
      timer.current = setInterval(play, 650);
      setPlaying(true);
    } catch {
      /* audio unavailable */
    }
  };

  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  return { playing, start, stop, toggle: () => (timer.current ? stop() : start()) };
}
