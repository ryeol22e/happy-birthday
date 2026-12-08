import Image from "next/image";
import type { Season } from "@/lib/birthday";
import { SHAPE_PATHS } from "@/lib/themes";

function Blossom({ x, y, s, fill = "#F7B5C6", core = "#E8708F", rot = 0 }: Readonly<{ x: number; y: number; s: number; fill?: string; core?: string; rot?: number }>) {
  return (
    <g transform={`translate(${x - s / 2} ${y - s / 2}) scale(${s / 24}) rotate(${rot} 12 12)`}>
      {[0, 72, 144, 216, 288].map((r) => <path key={r} d={SHAPE_PATHS.blossomPetal} fill={fill} transform={`rotate(${r} 12 12)`} />)}
      <circle cx="12" cy="12" r="2.4" fill={core} />
    </g>
  );
}

/** Film grain (fractal noise), tiled over the photo. */
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .5 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>",
)}")`;

/**
 * The hero backdrop: a season film photo printed with a paper margin (the section's desk color shows around it).
 * One grade for every photo so the four seasons read as one roll of film; a scrim keeps the copy legible.
 */
/** Film grade per season: the warm fade that suits autumn/winter turns pastel blossoms and greens muddy. */
const GRADE: Record<Season, string> = {
  spring: "saturate(1.05) contrast(.95) brightness(1.06)",
  summer: "saturate(1) contrast(.95) brightness(1.04)",
  autumn: "saturate(.8) contrast(.9) brightness(1.02) sepia(.08)",
  winter: "saturate(.8) contrast(.9) brightness(1.02) sepia(.08)",
};

export function Scene({ photo, season }: Readonly<{ photo: string; season: Season }>) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-2.5 overflow-hidden rounded-[3px] shadow-[inset_0_0_0_1px_rgb(0_0_0/.06)]">
      <Image
        src={photo}
        alt=""
        fill
        preload
        // full-bleed hero, a bit over 100vw: the camera drift scales the photo up to 1.1×
        sizes="110vw"
        quality={90}
        className="object-cover"
        style={{ filter: GRADE[season], animation: "drift-cam 28s ease-in-out infinite alternate" }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(120%_60%_at_50%_42%,rgb(20_14_10/.34),rgb(20_14_10/.08)_70%),linear-gradient(rgb(20_14_10/.18),transparent_30%,transparent_75%,rgb(20_14_10/.22))]" />
      {/* film light leak: a warm flare that sweeps across now and then */}
      <div className="absolute -inset-1/4 mix-blend-screen" style={{ background: "radial-gradient(closest-side, rgb(255 168 92 / .55), rgb(255 120 80 / .18) 55%, transparent)", animation: "leak 13s ease-in-out 2s infinite both" }} />
      <div className="absolute -inset-[180px] opacity-[.16] mix-blend-overlay" style={{ backgroundImage: GRAIN, animation: "grain .9s steps(6) infinite" }} />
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
