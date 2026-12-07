import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { parseCardInput, seasonOf } from "@/lib/birthday";
import { GROUND, SeasonIcon, groundPath } from "@/components/Scene";
import { PALETTES, SHAPE_PATHS } from "@/lib/themes";

const pad = (n: number) => String(n).padStart(2, "0");

/** Google Fonts subset containing only the glyphs we draw (keeps the image function tiny). */
async function font(weight: 400 | 700, text: string) {
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=Gaegu:wght@${weight}&text=${encodeURIComponent(text)}`,
  ).then((r) => r.text());
  const src = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
  if (!src) throw new Error("font subset not found");
  return fetch(src).then((r) => r.arrayBuffer());
}

/** Falling season bits: [left, top, size, rotation]. */
const SPOTS = [[560, 40, 30, -20], [660, 520, 24, 35], [60, 470, 22, 10], [1100, 30, 26, 60], [440, 120, 18, 15], [80, 60, 20, -30]];
const SPOT_SHAPE: Record<string, { d: string; colors: string[]; stroke?: boolean }> = {
  spring: { d: SHAPE_PATHS.petal, colors: ["#F4A7BB", "#EE8FA9", "#FFFFFF"] },
  summer: { d: "M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20z", colors: ["#FFFFFF", "#8DD3EC", "#FFD166"] },
  autumn: { d: SHAPE_PATHS.maple, colors: ["#D2642A", "#E8B13A", "#C9472B"] },
  winter: { d: SHAPE_PATHS.flake, colors: ["#FFFFFF", "#DDE6FF", "#FFFFFF"], stroke: true },
};
/** a + (b - a) * t for #RRGGBB colors. */
const mix = (a: string, b: string, t: number) =>
  "#" + [1, 3, 5].map((i) => {
    const x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16);
    return Math.round(x + (y - x) * t).toString(16).padStart(2, "0");
  }).join("");
console.assert(mix("#000000", "#ffffff", 0.5) === "#808080");


export async function GET(req: NextRequest) {
  const input = parseCardInput(Object.fromEntries(req.nextUrl.searchParams), new Date().getFullYear() + 1);
  if (!input) return new Response("bad request", { status: 400 });
  const { y, m, d } = input.birth;
  const season = seasonOf(m);
  const p = PALETTES[season];
  const spot = SPOT_SHAPE[season];
  const ground = GROUND[season](p);
  const polite = input.tone === "polite";
  const [l1, l2] = polite ? [`${input.name}님,`, "생일 축하해요"] : ["생일 축하해,", input.name];
  const to = polite ? `${input.name}님께` : `To. ${input.name}`;
  const date = `${pad(m)}.${pad(d)}`;
  const cta = polite ? "생일 카드가 도착했어요" : "생일 카드가 도착했어";
  const big = Math.max(l1.length, l2.length) > 8 ? 64 : 84;
  const glyphs = l1 + l2 + to + date + String(y) + cta;
  const [regular, bold] = await Promise.all([font(400, glyphs), font(700, glyphs)]);
  const flap = mix(p.paper, p.ink, 0.07); // Satori has no color-mix()

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 80px 0 96px", background: `linear-gradient(${p.sky}, ${p.skyEnd})`, color: p.skyInk, fontFamily: "Gaegu", position: "relative" }}>
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top: 0 }}>
          {ground.map((l, i) => {
            const k = 0.75; // a bit lower than on the phone: the envelope sits over it
            const layer = { ...l, h: l.h * k, amp: l.amp * k };
            const { edge, fill } = groundPath(layer, 1200 + l.w, 630 - layer.h);
            return (
              <g key={i}>
                <path d={fill} fill={l.color} />
                {l.foam && <path d={edge} fill="none" stroke="#fff" strokeWidth="3" />}
              </g>
            );
          })}
          {SPOTS.map(([x, y, s, rot], i) => (
            <path
              key={i}
              d={spot.d}
              transform={`translate(${x} ${y}) scale(${s / 24}) rotate(${rot} 12 12)`}
              fill={spot.stroke ? "none" : spot.colors[i % 3]}
              stroke={spot.stroke ? spot.colors[i % 3] : "none"}
              strokeWidth={spot.stroke ? 2 : 0}
            />
          ))}
        </svg>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 500 }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: big, fontWeight: 700, lineHeight: 1.12 }}>
            <span>{l1}</span>
            <span>{l2}</span>
          </div>
          <div style={{ marginTop: 28, fontSize: 36, fontWeight: 700, color: p.skyMuted }}>{cta}</div>
        </div>
        <div style={{ position: "relative", width: 500, height: 330, display: "flex", transform: "rotate(-4deg)", boxShadow: "0 24px 48px -20px rgba(40,20,30,.45)", borderRadius: 10, background: p.paper }}>
          <svg width="500" height="330" viewBox="0 0 500 330" style={{ position: "absolute", left: 0, top: 0 }}>
            <path d="M0 330 L250 190 L500 330" fill="none" stroke={p.line} strokeWidth="3" />
            <path d="M0 0 H500 L250 195 Z" fill={flap} />
            <circle cx="250" cy="195" r="34" fill={p.accent} />
            <path d="M250 214s-15-9-19-18c-3-7 1-14 8-14 4 0 7 2 8 5h6c1-3 4-5 8-5 7 0 11 7 8 14-4 9-19 18-19 18z" fill={p.paper} />
          </svg>
          <div style={{ position: "absolute", left: 40, bottom: 34, fontSize: 52, fontWeight: 700, color: p.ink, display: "flex" }}>{to}</div>
          <div style={{ position: "absolute", right: 34, bottom: 30, display: "flex", padding: 9, background: p.paper, border: `3px dashed ${p.line}`, transform: "rotate(6deg)" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 104, padding: "10px 0 10px", background: p.pop }}>
              <SeasonIcon season={season} size={26} />
              <span style={{ fontSize: 36, fontWeight: 700, lineHeight: 1, color: p.accentInk }}>{date}</span>
              <span style={{ fontSize: 20, color: p.ink, marginTop: 4 }}>{y}</span>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Gaegu", data: regular, weight: 400, style: "normal" },
        { name: "Gaegu", data: bold, weight: 700, style: "normal" },
      ],
      headers: { "cache-control": "public, max-age=86400, s-maxage=31536000, immutable" },
    },
  );
}
