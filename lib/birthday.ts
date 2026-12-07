// Pure date/astronomy logic for a birthday card. No React, no Next — runs in page, OG route and self-check.

export type Season = "spring" | "summer" | "autumn" | "winter";
export type Tone = "casual" | "polite";

export type CardInput = {
  name: string;
  birth: { y: number; m: number; d: number };
  tone: Tone;
  from?: string;
  msg?: string;
};

type Raw = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
// Trust boundary: strip control chars, collapse spaces, cap length.
const clean = (v: string | undefined, max: number) =>
  v?.replace(/[\u0000-\u001f\u007f]/g, "").replace(/\s+/g, " ").trim().slice(0, max) || undefined;

export function parseCardInput(raw: Raw, todayY: number): CardInput | null {
  const name = clean(first(raw.name), 20);
  // yyyy-MM-dd, yyyy.MM.dd, yyyyMMdd (one separator used consistently).
  const b = first(raw.birth)?.trim().match(/^(\d{4})([-.]?)(\d{2})\2(\d{2})$/);
  if (!name || !b) return null;
  const [y, m, d] = [Number(b[1]), Number(b[3]), Number(b[4])];
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (y < 1900 || y > todayY || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return {
    name,
    birth: { y, m, d },
    tone: first(raw.tone) === "polite" ? "polite" : "casual",
    from: clean(first(raw.from), 20),
    msg: clean(first(raw.msg), 100),
  };
}

const SEASON_BY_MONTH: Season[] = [
  "winter", "winter", "spring", "spring", "spring", "summer",
  "summer", "summer", "autumn", "autumn", "autumn", "winter",
];
export const seasonOf = (m: number): Season => SEASON_BY_MONTH[m - 1];

const utc = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d);
const DAY = 86_400_000;
const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

/** The birthday occurrence in year y (Feb 29 → Feb 28 in common years). */
export function birthdayIn(y: number, m: number, d: number) {
  return m === 2 && d === 29 && !isLeap(y) ? { y, m: 2, d: 28 } : { y, m, d };
}

/** Birthday occurrence closest to today — the one this card celebrates. Stable for the whole "birthday season". */
export function celebratedBirthday(birth: CardInput["birth"], today: { y: number; m: number; d: number }) {
  const t = utc(today.y, today.m, today.d);
  const cands = [today.y - 1, today.y, today.y + 1]
    .filter((y) => y > birth.y)
    .map((y) => birthdayIn(y, birth.m, birth.d));
  if (!cands.length) return birthdayIn(birth.y + 1, birth.m, birth.d);
  const gap = (x: { y: number; m: number; d: number }) => Math.abs(utc(x.y, x.m, x.d) - t);
  return cands.reduce((best, x) => (gap(x) < gap(best) ? x : best), cands[0]);
}

export const daysBetween = (a: { y: number; m: number; d: number }, b: { y: number; m: number; d: number }) =>
  Math.round((utc(b.y, b.m, b.d) - utc(a.y, a.m, a.d)) / DAY);

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
export const weekdayOf = (y: number, m: number, d: number) => WEEKDAYS[new Date(utc(y, m, d)).getUTCDay()] + "요일";

const ANIMALS: Record<string, string> = {
  자: "쥐", 축: "소", 인: "호랑이", 묘: "토끼", 진: "용", 사: "뱀",
  오: "말", 미: "양", 신: "원숭이", 유: "닭", 술: "개", 해: "돼지",
};
/** 띠 by 설날 (Korean dangi calendar via ICU). */
export function zodiacAnimal(y: number, m: number, d: number) {
  const parts = new Intl.DateTimeFormat("ko-KR-u-ca-dangi", { year: "numeric", timeZone: "UTC" }).formatToParts(
    new Date(utc(y, m, d)),
  );
  // "yearName" (e.g. 을해) is missing from the TS lib part types.
  const ganji = parts.find((p) => (p.type as string) === "yearName")?.value ?? "";
  return { ganji, animal: ANIMALS[ganji.slice(-1)] ?? "" };
}

const SIGNS: [number, number, string][] = [
  [1, 20, "염소자리"], [2, 19, "물병자리"], [3, 21, "물고기자리"], [4, 20, "양자리"],
  [5, 21, "황소자리"], [6, 22, "쌍둥이자리"], [7, 23, "게자리"], [8, 23, "사자자리"],
  [9, 23, "처녀자리"], [10, 23, "천칭자리"], [11, 23, "전갈자리"], [12, 22, "사수자리"],
];
/** Western sign; each entry = [month, first day of the NEXT sign in that month, sign before that day]. */
export function starSign(m: number, d: number) {
  const [, start, before] = SIGNS[m - 1];
  return d < start ? before : SIGNS[m % 12][2];
}

export const BIRTHSTONES = [
  ["가넷", "진실과 우정"], ["자수정", "성실과 평화"], ["아쿠아마린", "젊음과 행복"], ["다이아몬드", "영원한 사랑"],
  ["에메랄드", "행복과 행운"], ["진주", "건강과 장수"], ["루비", "열정과 자유"], ["페리도트", "부부의 행복"],
  ["사파이어", "성실과 진실"], ["오팔", "희망과 순결"], ["토파즈", "우정과 희망"], ["터키석", "성공과 승리"],
] as const;

const SYNODIC = 29.530588853;
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14); // 2000-01-06 18:14 UTC
/** Moon age (days) on the night of the date — 21:00 KST = 12:00 UTC. */
export function moonAge(y: number, m: number, d: number) {
  const days = (Date.UTC(y, m - 1, d, 12) - KNOWN_NEW_MOON) / DAY;
  return ((days % SYNODIC) + SYNODIC) % SYNODIC;
}
export function moonPhase(age: number) {
  const names = ["삭(새달)", "초승달", "상현달", "차오르는 달", "보름달", "기우는 달", "하현달", "그믐달"];
  const idx = Math.floor(((age / SYNODIC) * 8 + 0.5) % 8);
  return { name: names[idx], illum: (1 - Math.cos((2 * Math.PI * age) / SYNODIC)) / 2, waxing: age < SYNODIC / 2 };
}

/** Deterministic PRNG: same name+birth+year → same card. */
export function seededRandom(key: string) {
  let h = 2166136261;
  for (const ch of key) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0; // 32-bit wrap (same bits as `| 0`)
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const pick = <T,>(rnd: () => number, xs: readonly T[]) => xs[Math.floor(rnd() * xs.length)];
export function pickN<T>(rnd: () => number, xs: readonly T[], n: number) {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

/** Today's date in Korea. */
export function todayKST(now: Date) {
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(now).split("-").map(Number);
  return { y, m, d };
}
