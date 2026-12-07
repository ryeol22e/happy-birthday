import type { CSSProperties } from "react";
import type { Season } from "@/lib/birthday";
import { type Palette, SHAPE_PATHS } from "@/lib/themes";

export type Layer = { color: string; h: number; w: number; amp: number; dur?: number; foam?: boolean };

/** Rolling top edge from x=0 to `width`, one sine-ish bump per `w`, filled down to `h`. */
export function groundPath({ h, w, amp }: Layer, width = w, top = 0) {
  const y = top + amp + 2;
  let d = `M0 ${y}Q${w / 4} ${y - amp} ${w / 2} ${y}`;
  for (let x = w / 2; x < width; x += w / 2) d += `T${x + w / 2} ${y}`;
  return { edge: d, fill: `${d}V${top + h}H0Z` };
}

/** One seamless background tile of a layer (so it repeats across any screen width). */
function tile(l: Layer) {
  const { edge, fill } = groundPath(l);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${l.w}" height="${l.h}" viewBox="0 0 ${l.w} ${l.h}"><path d="${fill}" fill="${l.color}"/>${
    l.foam ? `<path d="${edge}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>` : ""
  }</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** Back → front. The front layer is the desk color, so the hero runs straight into the page. */
export const GROUND: Record<Season, (p: Palette) => Layer[]> = {
  spring: (p) => [
    { color: "#CFE7C2", h: 190, w: 560, amp: 34 },
    { color: "#F6C6D2", h: 140, w: 440, amp: 26 },
    { color: p.desk, h: 92, w: 380, amp: 20 },
  ],
  summer: (p) => [
    { color: "#A4DAF2", h: 200, w: 320, amp: 18, dur: 16 },
    { color: "#5FB4E2", h: 156, w: 240, amp: 16, dur: -11 },
    { color: "#3B97D3", h: 118, w: 280, amp: 14, dur: 13 },
    { color: p.desk, h: 74, w: 260, amp: 11, dur: 8, foam: true },
  ],
  autumn: (p) => [
    { color: "#E59A62", h: 186, w: 540, amp: 32 },
    { color: "#EDB98C", h: 136, w: 420, amp: 24 },
    { color: p.desk, h: 88, w: 380, amp: 20 },
  ],
  winter: (p) => [
    { color: "#7F93CF", h: 190, w: 540, amp: 32 },
    { color: "#C9D5F1", h: 140, w: 420, amp: 26 },
    { color: p.desk, h: 88, w: 360, amp: 18 },
  ],
};

function Blossom({ x, y, s, fill = "#F7B5C6", core = "#E8708F", rot = 0 }: Readonly<{ x: number; y: number; s: number; fill?: string; core?: string; rot?: number }>) {
  return (
    <g transform={`translate(${x - s / 2} ${y - s / 2}) scale(${s / 24}) rotate(${rot} 12 12)`}>
      {[0, 72, 144, 216, 288].map((r) => <path key={r} d={SHAPE_PATHS.blossomPetal} fill={fill} transform={`rotate(${r} 12 12)`} />)}
      <circle cx="12" cy="12" r="2.4" fill={core} />
    </g>
  );
}

function Leaf({ kind, x, y, s, rot, fill }: Readonly<{ kind: "maple" | "ginkgo"; x: number; y: number; s: number; rot: number; fill: string }>) {
  return <path d={SHAPE_PATHS[kind]} fill={fill} transform={`translate(${x - s / 2} ${y - s / 2}) scale(${s / 24}) rotate(${rot} 12 12)`} />;
}

const BLOSSOMS: [number, number, number, number][] = [[46, 36, 30, 10], [92, 58, 26, 40], [138, 44, 32, 5], [178, 70, 24, 60], [70, 82, 20, 20], [208, 52, 18, 30], [118, 18, 20, 50]];
const MEADOW: [number, number, number][] = [[24, 52, 22], [58, 84, 18], [96, 46, 16], [138, 104, 20], [250, 120, 16], [300, 92, 18], [344, 48, 16], [388, 80, 22], [432, 44, 18], [462, 106, 16], [196, 128, 14]];
const MAPLES: [("maple" | "ginkgo"), number, number, number, number, string][] = [
  ["maple", 196, 40, 34, -20, "#D2642A"], ["maple", 150, 62, 30, 15, "#C9472B"], ["maple", 112, 34, 26, -35, "#E0812F"],
  ["ginkgo", 74, 70, 22, 30, "#E8B13A"], ["maple", 172, 92, 24, 40, "#E8B13A"], ["maple", 60, 30, 20, 10, "#D2642A"],
];
const FALLEN: [("maple" | "ginkgo"), number, number, number, string][] = [
  ["maple", 40, 22, 30, "#C9472B"], ["ginkgo", 96, 34, -20, "#E8B13A"], ["maple", 150, 18, 70, "#E0812F"],
  ["maple", 300, 30, -40, "#D2642A"], ["ginkgo", 352, 20, 15, "#F2C94C"], ["maple", 420, 32, 55, "#E8B13A"],
];

/** Top-of-hero ornament + the things standing on the ground, laid out in the 480px card column. */
function Props({ season }: Readonly<{ season: Season }>) {
  switch (season) {
    case "spring":
      return (
        <>
          <svg className="absolute top-0 left-0" width="300" height="150" viewBox="0 0 240 120">
            <path d="M-6 28C40 30 90 46 150 44S220 60 236 64M70 38c10 18 4 34 -2 48M150 44c8-16 22-26 40-30" fill="none" stroke="#9B6B5E" strokeWidth="5" strokeLinecap="round" />
            {BLOSSOMS.map(([x, y, s, r]) => <Blossom key={`${x}${y}`} x={x} y={y} s={s} rot={r} fill={x % 3 ? "#F7B5C6" : "#FFFFFF"} />)}
          </svg>
          <svg className="absolute top-24 right-0 -scale-x-100" width="190" height="96" viewBox="0 0 240 120">
            <path d="M-6 28C40 30 90 46 150 44S220 60 236 64M70 38c10 18 4 34 -2 48" fill="none" stroke="#9B6B5E" strokeWidth="5" strokeLinecap="round" />
            {BLOSSOMS.slice(0, 5).map(([x, y, s, r]) => <Blossom key={`${x}${y}`} x={x} y={y} s={s} rot={r} fill={x % 2 ? "#FFFFFF" : "#F7B5C6"} />)}
          </svg>
          <svg className="absolute bottom-0 left-0" width="480" height="150" viewBox="0 0 480 150" style={{ maxWidth: "100%" }}>
            {MEADOW.map(([x, y, s], i) => (
              <g key={`${x}${y}`}>
                <path d={`M${x} ${y}v${s}`} stroke="#8DBF7A" strokeWidth="2" strokeLinecap="round" />
                <Blossom x={x} y={y} s={s} fill={["#F59AB2", "#FFFFFF", "#FFD66B"][i % 3]} core={i % 3 === 2 ? "#E0812F" : "#F2C14E"} rot={i * 23} />
              </g>
            ))}
          </svg>
        </>
      );
    case "summer":
      return (
        <>
          <span className="absolute top-12 right-8 size-[72px] rounded-full bg-[#FFD84D] shadow-[0_0_0_14px_rgb(255_216_77/.25),0_0_60px_20px_rgb(255_216_77/.35)]" />
          <svg className="absolute top-20 left-6" width="120" height="44" viewBox="0 0 120 44" fill="#fff">
            <circle cx="30" cy="28" r="16" /><circle cx="54" cy="20" r="20" /><circle cx="80" cy="28" r="15" /><rect x="14" y="28" width="82" height="16" rx="8" />
          </svg>
          <svg className="absolute top-40 right-24 opacity-90" width="70" height="26" viewBox="0 0 70 26" fill="#fff">
            <circle cx="20" cy="16" r="10" /><circle cx="36" cy="11" r="11" /><circle cx="52" cy="16" r="9" /><rect x="10" y="16" width="50" height="10" rx="5" />
          </svg>
          <svg className="absolute top-36 left-36" width="54" height="20" viewBox="0 0 54 20" fill="none" stroke="#33586E" strokeWidth="2" strokeLinecap="round">
            <path d="M2 8q6-6 12 0q6-6 12 0M32 16q5-5 10 0q5-5 10 0" />
          </svg>
        </>
      );
    case "autumn":
      return (
        <>
          <svg className="absolute top-0 right-0" width="300" height="170" viewBox="0 0 230 130">
            <path d="M236 18C190 22 140 40 90 38S30 50 10 62M160 30c-8 20-4 40 8 58M100 38c-10 14-26 22-42 24" fill="none" stroke="#7A4A35" strokeWidth="5" strokeLinecap="round" />
            {MAPLES.map(([k, x, y, s, r, f]) => <Leaf key={`${x}${y}`} kind={k} x={x} y={y} s={s} rot={r} fill={f} />)}
          </svg>
          <svg className="absolute bottom-0 left-0" width="480" height="140" viewBox="0 0 480 140" style={{ maxWidth: "100%" }}>
            {FALLEN.map(([k, x, s, r, f], i) => <Leaf key={x} kind={k} x={x} y={i % 2 ? 70 : 110} s={s * 1.2} rot={r} fill={f} />)}
          </svg>
        </>
      );
    case "winter":
      return (
        <>
          <svg className="absolute top-12 right-8" width="64" height="64" viewBox="0 0 64 64">
            <defs><mask id="moon-cut"><rect width="64" height="64" fill="#fff" /><circle cx="44" cy="24" r="24" fill="#000" /></mask></defs>
            <circle cx="32" cy="32" r="26" fill="#FFE9A8" mask="url(#moon-cut)" />
          </svg>
          <svg className="absolute bottom-0 left-0" width="480" height="170" viewBox="0 0 480 170" style={{ maxWidth: "100%" }}>
            {[[40, 70, 1.15], [86, 96, 0.85], [404, 60, 1.25], [446, 96, 0.8]].map(([x, y, k]) => (
              <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
                <rect x="-4" y="46" width="8" height="14" fill="#5A4636" />
                <path d="M0 -14L22 22H-22ZM0 6L28 48H-28Z" fill="#2E5B63" />
                <path d="M0 -14L9 1C4 4 -4 0 -9 1ZM0 6L10 21C4 25 -6 20 -11 22Z" fill="#fff" />
              </g>
            ))}
          </svg>
        </>
      );
  }
}

/** The hero's season landscape: sky gradient is on the section; this draws everything else. */
export function Scene({ season, palette }: Readonly<{ season: Season; palette: Palette }>) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {GROUND[season](palette).map((l, i) => (
        <div
          key={i}
          className="absolute inset-x-0 bottom-0"
          style={{
            height: l.h,
            backgroundImage: tile(l),
            backgroundRepeat: "repeat-x",
            backgroundPosition: l.dur ? "0 0" : `${i * 70}px 0`,
            ["--tile" as string]: `${(l.dur ?? 0) < 0 ? -l.w : l.w}px`,
            animation: l.dur ? `wave ${Math.abs(l.dur)}s linear infinite` : undefined,
          } as CSSProperties}
        />
      ))}
      <div className="absolute inset-y-0 left-1/2 w-full max-w-[480px] -translate-x-1/2">
        <Props season={season} />
      </div>
    </div>
  );
}

/** Small season mark for stamps. */
export function SeasonIcon({ season, size = 18 }: Readonly<{ season: Season; size?: number }>) {
  // Called as a function so the OG renderer (Satori) sees only intrinsic elements inside <svg>.
  if (season === "spring") return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>{Blossom({ x: 12, y: 12, s: 24, fill: "#F59AB2", core: "#C2335A" })}</svg>;
  if (season === "autumn") return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden><path d={SHAPE_PATHS.maple} fill="#D2642A" /></svg>;
  if (season === "winter") return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden fill="none" stroke="#3249B8" strokeWidth="2" strokeLinecap="round"><path d={SHAPE_PATHS.flake} /></svg>;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden fill="none" stroke="#1A62B0" strokeWidth="2.2" strokeLinecap="round">
      <path d="M2 9q2.5-3 5 0t5 0t5 0t5 0M2 16q2.5-3 5 0t5 0t5 0t5 0" />
    </svg>
  );
}
