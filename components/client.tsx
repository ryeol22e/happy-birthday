"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { type EnvelopeStyle, type Particle, SHAPE_PATHS } from "@/lib/themes";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Near (big, out of focus, quicker), in focus, far (small, slower) — like things drifting past a lens. */
const DEPTH = [
  { scale: 2.6, filter: "blur(2.5px)", opacity: 0.85, speed: 0.75 },
  { scale: 1.2, filter: "drop-shadow(0 2px 2px rgb(0 0 0 / .3))", opacity: 1, speed: 1 },
  { scale: 0.6, filter: "blur(.6px)", opacity: 0.8, speed: 1.4 },
];

/** Photographic stand-ins: snow is a soft dot (not a snowflake icon), water glints and bubbles stay round. */
function LensShape({ p }: Readonly<{ p: Particle }>) {
  if (p.shape === "dot" || p.shape === "flake")
    return <span className="block rounded-full" style={{ width: p.size * 0.5, height: p.size * 0.5, background: p.color, boxShadow: `0 0 ${p.size * 0.6}px ${p.color}` }} />;
  if (p.shape === "ring")
    return <span className="block rounded-full border border-white/80 bg-[radial-gradient(circle_at_35%_30%,rgb(255_255_255/.7),transparent_45%)]" style={{ width: p.size, height: p.size }} />;
  return <svg aria-hidden width={p.size} height={p.size} viewBox="0 0 24 24" fill={p.color}><path d={SHAPE_PATHS[p.shape as keyof typeof SHAPE_PATHS]} /></svg>;
}

/** Season particles drifting over the whole page (fixed to the viewport, never catches taps). */
export function LensParticles({ items }: Readonly<{ items: Particle[] }>) {
  return (
    <div aria-hidden className="particles pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {/* Each seeded particle twice, half a cycle apart, so the hero never looks empty (the seed stays untouched). */}
      {[0, 1].flatMap((copy) => items.map((p) => {
        const z = DEPTH[(p.id + copy) % 3];
        const dur = p.duration * z.speed;
        return (
          <span
            key={`${copy}-${p.id}`}
            className="absolute will-change-transform"
            style={{
              left: `${(p.left + copy * 3.6) % 100}%`,
              top: p.anim === "float" ? 0 : `${(p.top + copy * 47) % 90}%`,
              // negative delay: already mid-flight on the first frame
              animation: `${p.anim} ${dur.toFixed(1)}s ${p.anim === "twinkle" ? "ease-in-out" : "linear"} -${(p.delay + copy * dur / 2).toFixed(1)}s infinite both`,
            }}
          >
            <span className="block" style={{ transform: `scale(${z.scale})`, filter: z.filter, opacity: z.opacity }}>
              <LensShape p={p} />
            </span>
          </span>
        );
      }))}
    </div>
  );
}

/** Calls back while the element is on screen (or once, when `once`). */
function useInView<T extends Element>(cb: (inView: boolean) => void, once = false) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      cb(e.isIntersecting);
      if (once && e.isIntersecting) io.disconnect();
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return ref;
}

/** Number rolls up from 0 once visible. Server HTML already holds the final value. */
export function CountUp({ value }: Readonly<{ value: number }>) {
  const [shown, setShown] = useState(value);
  const ref = useInView<HTMLSpanElement>((v) => {
    if (!v || reduced()) return;
    const start = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / 1600);
      setShown(Math.round(value * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, true);
  return <span ref={ref}>{shown.toLocaleString("ko-KR")}</span>;
}

const FLAP_PATTERN: Record<EnvelopeStyle, string> = {
  airmail: "none",
  dots: "radial-gradient(var(--pop) 3.5px, transparent 4px) 0 0 / 18px 18px",
  gingham:
    "repeating-linear-gradient(0deg, color-mix(in srgb, var(--accent) 22%, transparent) 0 9px, transparent 9px 18px), repeating-linear-gradient(90deg, color-mix(in srgb, var(--accent) 22%, transparent) 0 9px, transparent 9px 18px)",
};

/** The sealed envelope artwork. `open` plays the flap + letter-slide animation. */
function Envelope({ variant, open, to, stamp, sticker, peek, onOpen }: Readonly<{
  variant: EnvelopeStyle; open: boolean; to: ReactNode; stamp: ReactNode; sticker?: ReactNode; peek: ReactNode; onOpen: () => void;
}>) {
  const ease = "cubic-bezier(.2,.8,.2,1)";
  return (
    <div
      className="relative h-[210px] w-[320px] rounded-md shadow-[0_1px_1px_rgb(45_32_24/.2),0_8px_12px_-4px_rgb(45_32_24/.28),0_30px_50px_-14px_rgb(45_32_24/.5)] [perspective:1000px]"
      style={{
        background: variant === "airmail"
          ? "repeating-linear-gradient(-45deg, var(--accent) 0 12px, var(--paper) 12px 20px, var(--accent-ink) 20px 32px, var(--paper) 32px 40px)"
          : "var(--paper)",
        padding: variant === "airmail" ? 6 : 0,
      }}
    >
      {/* Tap target for the envelope; keyboard users get the "카드 열어 보기" button. */}
      {!open && (
        <button type="button" tabIndex={-1} aria-hidden onClick={onOpen} className="absolute inset-0 z-10 cursor-pointer rounded-md" />
      )}
      <div className="relative size-full">
        {/* inside of the envelope */}
        <div className="absolute inset-0 rounded-sm" style={{ background: "color-mix(in srgb, var(--accent) 28%, var(--paper))" }} />
        {/* the letter, folded */}
        <div
          className="absolute inset-x-3 top-2 h-[188px] rounded-sm bg-paper px-6 py-5 text-ink shadow-paper"
          style={{
            viewTransitionName: "letter",
            transform: open ? "translateY(-148px)" : "none",
            zIndex: open ? 3 : 1,
            transition: `transform .9s ${ease} .35s, z-index 0s 1.05s`,
          }}
        >
          {peek}
        </div>
        {/* pocket */}
        <div className="absolute inset-0 z-[2] rounded-sm bg-paper" style={{ clipPath: "polygon(0 0, 50% 54%, 100% 0, 100% 100%, 0 100%)" }}>
          <svg aria-hidden className="absolute inset-0 size-full" viewBox="0 0 320 210" preserveAspectRatio="none" fill="none" stroke="var(--line)" strokeWidth="1.5">
            <path d="M0 210 L160 118 L320 210" />
          </svg>
          <div className="absolute bottom-5 left-6 font-hand text-[30px] leading-none font-bold text-ink">{to}</div>
          <div className="absolute right-5 bottom-5 rotate-6">{stamp}</div>
        </div>
        {/* flap (wrapper carries the shadow: clip-path would cut it off the flap itself) */}
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-[60%] origin-top drop-shadow-[0_2px_2px_rgb(40_20_30/.14)]"
          style={{
            transform: open ? "rotateX(180deg)" : "none",
            zIndex: open ? 0 : 4,
            transition: `transform .5s ease-in-out, z-index 0s ${open ? ".25s" : "0s"}`,
          }}
        >
          <div
            className="size-full"
            style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)", background: `${FLAP_PATTERN[variant]}, color-mix(in srgb, var(--paper) 93%, var(--ink))` }}
          />
        </div>
        <span
          aria-hidden
          className="absolute top-[60%] left-1/2 z-[5] flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-accent shadow-paper transition duration-300"
          style={{ opacity: open ? 0 : 1, scale: open ? 0.6 : 1 }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="var(--paper)"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.4h2c.7-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" /></svg>
        </span>
        <div className="transition-opacity duration-300" style={{ opacity: open ? 0 : 1 }}>{sticker}</div>
      </div>
    </div>
  );
}

type Phase = "sealed" | "opening" | "read";

/**
 * The whole first act: a sealed envelope is the only thing on screen. Opening it pulls the letter out,
 * then the letter morphs (View Transition) into the full letter, and the rest of the card appears below it.
 */
export function CardOpening({ variant, arrival, to, stamp, sticker, peek, letter, rest, backdrop, heroStyle }: Readonly<{
  variant: EnvelopeStyle; arrival: string; to: ReactNode; stamp: ReactNode; sticker?: ReactNode;
  peek: ReactNode; letter: ReactNode; rest: ReactNode; backdrop: ReactNode; heroStyle: CSSProperties;
}>) {
  const [phase, setPhase] = useState<Phase>("sealed");
  const letterRef = useRef<HTMLElement>(null);
  const open = phase !== "sealed";

  useEffect(() => { if (phase === "read") letterRef.current?.focus({ preventScroll: true }); }, [phase]);

  function read() {
    const apply = () => { flushSync(() => setPhase("read")); window.scrollTo(0, 0); };
    if (document.startViewTransition && !reduced()) document.startViewTransition(apply);
    else apply();
  }
  function start() {
    if (phase !== "sealed") return;
    if (reduced()) return read();
    setPhase("opening");
    setTimeout(read, 1300);
  }

  return (
    <>
      <section
        className={`relative flex flex-col items-center overflow-hidden px-5 ${phase === "read" ? "pt-14 pb-[150px]" : "min-h-svh justify-center pt-16 pb-[180px]"}`}
        style={heroStyle}
      >
        {backdrop}
        {phase === "read" ? (
          <article ref={letterRef} tabIndex={-1} className="relative w-full max-w-[380px] outline-none" style={{ viewTransitionName: "letter" }}>
            {letter}
          </article>
        ) : (
          <div className="relative flex w-full flex-col items-center">
            <div className="flex h-[150px] w-full items-end justify-center pb-7">
              <p className="text-center font-hand text-[26px] leading-snug font-bold text-desk-ink [text-shadow:0_1px_12px_rgb(0_0_0/.45)] transition-opacity duration-300" style={{ opacity: open ? 0 : 1 }}>
                {arrival}
              </p>
            </div>

            <Envelope variant={variant} open={open} to={to} stamp={stamp} sticker={sticker} peek={peek} onOpen={start} />

            <div className="mt-9 flex min-h-[52px] items-center">
              <button
                type="button"
                onClick={start}
                disabled={open}
                className="min-h-[48px] cursor-pointer rounded-full border border-white/75 bg-white/10 px-7 text-[15px] font-semibold text-white backdrop-blur-[2px] transition-opacity duration-300 disabled:opacity-0"
              >
                카드 열어 보기
              </button>
            </div>
          </div>
        )}
      </section>
      <div hidden={phase !== "read"}>{rest}</div>
    </>
  );
}

const CONFETTI = ["var(--accent)", "var(--paper)", "var(--pop)", "var(--accent-ink)", "var(--line)"];
const SPRINKLES = [[42, 150, 20], [70, 168, -30], [98, 146, 45], [130, 170, 10], [160, 150, -40], [188, 166, 30], [206, 144, -15]];

/** A small folded birthday card: cake printed on the top half, the line and the candle control on the bottom half. */
export function Cake({ before, after }: Readonly<{ before: string; after: string }>) {
  const [blown, setBlown] = useState(false);
  return (
    <section className="relative overflow-hidden px-6 pt-6 pb-20">
      {blown && (
        <div aria-hidden className="pointer-events-none absolute inset-0 motion-reduce:hidden">
          {Array.from({ length: 22 }, (_, i) => (
            <span
              key={i}
              className="absolute top-0"
              style={{
                left: `${(i * 97) % 100}%`,
                width: i % 2 ? 10 : 8,
                height: i % 2 ? 7 : 13,
                borderRadius: i % 3 ? 3 : "50%",
                background: CONFETTI[i % CONFETTI.length],
                ["--dx" as string]: `${((i * 37) % 120) - 60}px`,
                animation: `confetti ${2.2 + (i % 5) * 0.25}s ease-in ${(i % 6) * 0.08}s both`,
              }}
            />
          ))}
        </div>
      )}
      <div className="mx-auto max-w-[340px] -rotate-1 rounded-sm bg-paper text-ink shadow-paper">
        <div className="flex justify-center rounded-t-sm px-6 pt-9 pb-5" style={{ background: "color-mix(in srgb, var(--line) 45%, var(--paper))" }}>
          <div className="relative h-[200px] w-[240px]">
            {blown ? (
              <span aria-hidden className="absolute top-[10px] left-[116px]">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="absolute size-3 rounded-full bg-desk-muted/50"
                    style={{ ["--sx" as string]: `${(i - 1) * 14}px`, animation: `smoke 1.8s ease-out ${i * 0.25}s both` }}
                  />
                ))}
              </span>
            ) : (
              <div
                aria-hidden
                className="absolute top-0 left-[112px] h-[26px] w-4 origin-bottom"
                style={{
                  borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%",
                  background: "#FFB84D",
                  boxShadow: "0 0 22px 6px rgba(255,184,77,.55)",
                  animation: "flicker .9s ease-in-out infinite",
                }}
              />
            )}
            <svg aria-hidden viewBox="0 0 240 200" className="absolute inset-0 size-full">
              <defs>
                <pattern id="candle-stripe" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                  <rect width="8" height="8" fill="var(--paper)" /><rect width="4" height="8" fill="var(--accent)" />
                </pattern>
              </defs>
              <ellipse cx="120" cy="190" rx="112" ry="9" fill="var(--ink)" opacity=".12" />
              <rect x="20" y="108" width="200" height="80" rx="16" fill="var(--accent)" />
              <rect x="20" y="108" width="200" height="16" rx="8" fill="var(--paper)" />
              {[34, 58, 86, 112, 140, 166, 192, 208].map((x, i) => <circle key={x} cx={x} cy="124" r={i % 2 ? 6 : 8} fill="var(--paper)" />)}
              {SPRINKLES.map(([x, y, r]) => <rect key={x} x={x} y={y} width="10" height="4" rx="2" fill="var(--pop)" transform={`rotate(${r} ${x + 5} ${y + 2})`} />)}
              <rect x="52" y="64" width="136" height="50" rx="14" fill="var(--pop)" />
              <rect x="52" y="64" width="136" height="12" rx="6" fill="var(--paper)" />
              {[66, 92, 120, 148, 174].map((x, i) => <circle key={x} cx={x} cy="76" r={i % 2 ? 5 : 6.5} fill="var(--paper)" />)}
              <rect x="114" y="26" width="12" height="40" rx="3" fill="url(#candle-stripe)" />
            </svg>
            {/* The candle is what people tap; the real control is the button below. */}
            {!blown && <button type="button" tabIndex={-1} aria-hidden onClick={() => setBlown(true)} className="absolute inset-0 cursor-pointer" />}
          </div>
        </div>
        {/* Fold crease */}
        <div aria-hidden className="h-3 bg-gradient-to-b from-ink/10 to-transparent" />
        <div className="flex flex-col items-center gap-1 px-6 pt-3 pb-6">
          <h2 aria-live="polite" className="text-center font-hand text-[28px] leading-snug font-bold text-balance">{blown ? after : before}</h2>
          <button
            type="button"
            onClick={() => setBlown(!blown)}
            className={`min-h-11 cursor-pointer px-4 font-hand font-bold underline decoration-2 underline-offset-[6px] ${blown ? "text-[20px] text-muted" : "text-[26px] text-accent-ink"}`}
          >
            {blown ? "다시 켜기" : "촛불 끄기"}
          </button>
        </div>
      </div>
    </section>
  );
}
