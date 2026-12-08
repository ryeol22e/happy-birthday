import type { CSSProperties } from "react";
import type { Season } from "./birthday";

/**
 * sky = the hero's season landscape (top → bottom; its ground ends in the desk color).
 * desk = page background the paper objects sit on; paper/ink = the objects themselves.
 */
export type Palette = {
  sky: string; skyEnd: string; skyInk: string; skyMuted: string;
  desk: string; deskInk: string; deskMuted: string;
  paper: string; ink: string; muted: string;
  accent: string; accentInk: string; pop: string; line: string;
};

export const PALETTES: Record<Season, Palette> = {
  spring: { sky: "#FFF6F8", skyEnd: "#FDE8EC", skyInk: "#3A2230", skyMuted: "#7A4E5E", desk: "#FBE1E6", deskInk: "#3A2230", deskMuted: "#7A4E5E", paper: "#FFFDFB", ink: "#3A2230", muted: "#7A5866", accent: "#EC5A7E", accentInk: "#C2335A", pop: "#FFE38A", line: "#F3C2CE" },
  summer: { sky: "#D6F0FC", skyEnd: "#EEF9FE", skyInk: "#0F2A3D", skyMuted: "#33586E", desk: "#CFEAF7", deskInk: "#0F2A3D", deskMuted: "#33586E", paper: "#FFFEFA", ink: "#0F2A3D", muted: "#46677A", accent: "#2E7FD6", accentInk: "#1A62B0", pop: "#FFD84D", line: "#B3D8EC" },
  autumn: { sky: "#C9E3F5", skyEnd: "#EEF5F8", skyInk: "#3A2316", skyMuted: "#5E4535", desk: "#F7D4B4", deskInk: "#3A2316", deskMuted: "#74492F", paper: "#FFFCF7", ink: "#3A2316", muted: "#765440", accent: "#E0612B", accentInk: "#B44515", pop: "#F2C14E", line: "#EECBAA" },
  winter: { sky: "#131B42", skyEnd: "#2A3A76", skyInk: "#FFFFFF", skyMuted: "#C4CCEB", desk: "#E6EDF8", deskInk: "#1E2547", deskMuted: "#59618A", paper: "#FFFFFF", ink: "#1E2547", muted: "#59618A", accent: "#4A63D8", accentInk: "#3249B8", pop: "#FFD66B", line: "#D3DAF2" },
};

/** Palette as CSS custom properties (read by the Tailwind tokens in globals.css). */
export const paletteVars = (p: Palette) =>
  Object.fromEntries(Object.entries(p).map(([k, v]) => [`--${k.replace(/[A-Z]/g, "-$&").toLowerCase()}`, v])) as CSSProperties;

export const SEASON_LABEL: Record<Season, string> = { spring: "봄", summer: "여름", autumn: "가을", winter: "겨울" };

export type Shape = "petal" | "maple" | "ginkgo" | "flake" | "dot" | "ring";
type ParticleSet = { shapes: Shape[]; anim: "fall" | "drift" | "float" | "twinkle" | "sway"; colors: string[] };

/** 24×24 silhouettes shared by particles, the hero landscape, stamps and the OG image. `flake` is drawn with strokes. */
export const SHAPE_PATHS = {
  petal: "M12 22C5.5 17 3.5 9.5 8 3.5l4 3.2 4-3.2c4.5 6 2.5 13.5-4 18.5z",
  maple: "M12 1.5l1.9 4.1 2.6-1.3-.4 4.3 3.4-1.9-.9 3.1 3.9.6-2.8 2.7 1.4 1.4-4.6.5.8 2.4-4.5-1.3V22h-1.6v-6.1l-4.5 1.3.8-2.4-4.6-.5 1.4-1.4L1 10.2l3.9-.6-.9-3.1 3.4 1.9-.4-4.3 2.6 1.3z",
  ginkgo: "M12.8 20h-1.6v-5.2C6.6 14.4 2.6 10.3 2.5 4.6 5.4 6 8.6 6.2 11.2 7.6l.8-2.4.8 2.4c2.6-1.4 5.8-1.6 8.7-3-.1 5.7-4.1 9.8-8.7 10.2z",
  flake: "M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10M9.5 3.8L12 6l2.5-2.2M9.5 20.2L12 18l2.5 2.2M4 10.6l3.2-.9-.7-3.2M20 13.4l-3.2.9.7 3.2M4 13.4l3.2.9-.7 3.2M20 10.6l-3.2-.9.7-3.2",
  /** one blossom petal pointing up from (12,12); rotate ×5 for a cherry blossom */
  blossomPetal: "M12 12C8.5 9 8.5 4.5 10.5 2.5l1.5 1.3 1.5-1.3c2 2 2 6.5-1.5 9.5z",
} as const;

/** Animation variants — one particle set per card, picked by seed. */
export const PARTICLES: Record<Season, ParticleSet[]> = {
  spring: [
    { shapes: ["petal"], anim: "fall", colors: ["#F4A7BB", "#F7C1CE", "#EE8FA9"] },
    { shapes: ["petal"], anim: "drift", colors: ["#FFFFFF", "#FBD3DD", "#F4A7BB"] },
  ],
  summer: [
    { shapes: ["ring"], anim: "float", colors: ["#FFFFFF", "#8DD3EC", "#FFFFFF"] },
    { shapes: ["dot"], anim: "twinkle", colors: ["#FFFFFF", "#FFD166", "#8DD3EC"] },
  ],
  autumn: [
    { shapes: ["maple", "ginkgo"], anim: "sway", colors: ["#D2642A", "#E8B13A", "#B4432A"] },
    { shapes: ["maple", "maple", "ginkgo"], anim: "drift", colors: ["#E0712F", "#C9472B", "#E8B13A"] },
  ],
  winter: [
    { shapes: ["dot", "dot", "flake"], anim: "fall", colors: ["#FFFFFF", "#DDE6FF", "#FFFFFF"] },
    { shapes: ["dot", "dot", "flake"], anim: "twinkle", colors: ["#FFFFFF", "#FFE9A8", "#DDE6FF"] },
  ],
};

/** Hero photos (Unsplash License, see public/seasons/CREDITS.md), one picked by seed. */
export const PHOTOS: Record<Season, string[]> = {
  spring: ["/seasons/spring-palace.jpg", "/seasons/spring-river.jpg"],
  summer: ["/seasons/summer-bamboo.jpg", "/seasons/summer-sunflower.jpg"],
  autumn: ["/seasons/autumn-1.jpg", "/seasons/autumn-2.jpg"],
  winter: ["/seasons/winter-1.jpg", "/seasons/winter-2.jpg"],
};

/** Envelope pattern variants (flap/border), picked by seed. */
export const ENVELOPES = ["airmail", "dots", "gingham"] as const;
export type EnvelopeStyle = (typeof ENVELOPES)[number];

export type Particle = {
  id: number; left: number; top: number; size: number; color: string; duration: number; delay: number; shape: Shape; anim: string;
};

export function makeParticles(set: ParticleSet, rnd: () => number, count = 14): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.round(((i + rnd()) / count) * 1000) / 10,
    top: set.anim === "twinkle" ? Math.round(rnd() * 900) / 10 : 0,
    size: Math.round(10 + rnd() * 10),
    color: set.colors[i % set.colors.length],
    duration: Math.round((set.anim === "twinkle" ? 2.5 + rnd() * 3 : 8 + rnd() * 6) * 10) / 10,
    delay: Math.round(rnd() * 8 * 10) / 10,
    shape: set.shapes[i % set.shapes.length],
    anim: set.anim,
  }));
}
