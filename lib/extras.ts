// Extra birthday facts: planet ages, upcoming milestones, "how old were you then", minimum wage receipt.
// Pure functions; UI wiring lives with the card renderer.
import { pickN } from "./birthday.ts";

type Ymd = { y: number; m: number; d: number };
const DAY = 86_400_000;
const ms = ({ y, m, d }: Ymd) => Date.UTC(y, m - 1, d);
const ymd = (t: number): Ymd => {
  const dt = new Date(t);
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
};
const daysFrom = (a: Ymd, b: Ymd) => Math.round((ms(b) - ms(a)) / DAY);

/** Sidereal orbital periods in Earth days — NASA Planetary Fact Sheet. */
const PLANETS = [
  { name: "수성", days: 87.969 },
  { name: "금성", days: 224.701 },
  { name: "화성", days: 686.98 },
  { name: "목성", days: 4332.589 },
  { name: "토성", days: 10759.22 },
] as const;

/** Age on each planet at `at`, plus the next Mars birthday after `today`. */
export function planetAges(birth: Ymd, at: Ymd, today: Ymd) {
  const lived = daysFrom(birth, at);
  const ages = PLANETS.map((p) => ({ name: p.name, age: lived / p.days }));
  const mars = PLANETS[2].days;
  const n = Math.floor(daysFrom(birth, today) / mars) + 1;
  return { ages, nextMars: ymd(ms(birth) + Math.round(n * mars) * DAY), marsBirthdayNo: n };
}

/** Day-count milestones counted Korean-style (birth day = day 1), and second milestones from midnight of birth day. */
const MILESTONES: { label: string; offsetDays: number; approx?: boolean }[] = [
  ...[5000, 10000, 15000, 20000, 25000].map((n) => ({ label: `${n.toLocaleString("ko-KR")}번째 날`, offsetDays: n - 1 })),
  ...[5, 10, 15, 20].map((n) => ({ label: `${n}억 초`, offsetDays: Math.floor((n * 1e8) / 86400), approx: true })),
];

/** Next upcoming milestones (today included), soonest first. */
export function upcomingMilestones(birth: Ymd, today: Ymd, count = 2) {
  const t = ms(today);
  return MILESTONES.map((x) => ({ ...x, at: ms(birth) + x.offsetDays * DAY }))
    .filter((x) => x.at >= t)
    .sort((a, b) => a.at - b.at)
    .slice(0, count)
    .map((x) => ({ label: x.label, date: ymd(x.at), dday: Math.round((x.at - t) / DAY), approx: !!x.approx }));
}

/** Shared Korean memories (dates in KST). No politics, no disasters. */
export const MOMENTS: { date: Ymd; text: string }[] = [
  { date: { y: 1986, m: 9, d: 20 }, text: "서울 아시안게임이 열렸을 때" },
  { date: { y: 1988, m: 9, d: 17 }, text: "서울 올림픽 개막식이 열렸을 때" },
  { date: { y: 1993, m: 8, d: 7 }, text: "대전 엑스포가 열렸을 때" },
  { date: { y: 2002, m: 6, d: 22 }, text: "월드컵 4강 진출에 온 나라가 들썩였을 때" },
  { date: { y: 2009, m: 11, d: 28 }, text: "아이폰이 한국에 처음 나왔을 때" },
  { date: { y: 2010, m: 2, d: 26 }, text: "김연아가 밴쿠버에서 금메달을 땄을 때" },
  { date: { y: 2012, m: 7, d: 15 }, text: "‘강남스타일’ 뮤직비디오가 공개됐을 때" },
  { date: { y: 2016, m: 3, d: 13 }, text: "이세돌이 알파고를 상대로 1승을 거뒀을 때" },
  { date: { y: 2018, m: 2, d: 9 }, text: "평창 동계올림픽 개막식이 열렸을 때" },
  { date: { y: 2020, m: 2, d: 10 }, text: "‘기생충’이 아카데미 작품상을 받았을 때" },
  { date: { y: 2020, m: 9, d: 1 }, text: "BTS ‘Dynamite’가 빌보드 1위에 올랐을 때" },
  { date: { y: 2021, m: 9, d: 17 }, text: "‘오징어 게임’이 공개됐을 때" },
];

const ageAt = (birth: Ymd, at: Ymd) =>
  at.y - birth.y - (at.m < birth.m || (at.m === birth.m && at.d < birth.d) ? 1 : 0);

/** Up to `count` moments that happened after birth and before today, oldest first. */
export function momentsSince(birth: Ymd, today: Ymd, rnd: () => number, count = 3) {
  const fit = MOMENTS.filter((x) => ms(x.date) > ms(birth) && ms(x.date) <= ms(today));
  return pickN(rnd, fit, count)
    .sort((a, b) => ms(a.date) - ms(b.date))
    .map((x) => ({ ...x, age: ageAt(birth, x.date) }));
}

/** Hourly minimum wage (won) by period start — 최저임금위원회 연도별 결정현황. 1988 = group 1 / group 2. */
const MIN_WAGE: [Ymd, string][] = [
  [{ y: 1988, m: 1, d: 1 }, "462.5~487.5"], [{ y: 1989, m: 1, d: 1 }, "600"], [{ y: 1990, m: 1, d: 1 }, "690"],
  [{ y: 1991, m: 1, d: 1 }, "820"], [{ y: 1992, m: 1, d: 1 }, "925"], [{ y: 1993, m: 1, d: 1 }, "1,005"],
  [{ y: 1994, m: 1, d: 1 }, "1,085"], [{ y: 1994, m: 9, d: 1 }, "1,170"], [{ y: 1995, m: 9, d: 1 }, "1,275"],
  [{ y: 1996, m: 9, d: 1 }, "1,400"], [{ y: 1997, m: 9, d: 1 }, "1,485"], [{ y: 1998, m: 9, d: 1 }, "1,525"],
  [{ y: 1999, m: 9, d: 1 }, "1,600"], [{ y: 2000, m: 9, d: 1 }, "1,865"], [{ y: 2001, m: 9, d: 1 }, "2,100"],
  [{ y: 2002, m: 9, d: 1 }, "2,275"], [{ y: 2003, m: 9, d: 1 }, "2,510"], [{ y: 2004, m: 9, d: 1 }, "2,840"],
  [{ y: 2005, m: 9, d: 1 }, "3,100"], [{ y: 2007, m: 1, d: 1 }, "3,480"], [{ y: 2008, m: 1, d: 1 }, "3,770"],
  [{ y: 2009, m: 1, d: 1 }, "4,000"], [{ y: 2010, m: 1, d: 1 }, "4,110"],
];

/** Minimum hourly wage in effect on the birth date (1988-01-01 … 2010-12-31), else null. */
export function minWageOn(birth: Ymd) {
  if (ms(birth) < ms(MIN_WAGE[0][0]) || birth.y > 2010) return null;
  return MIN_WAGE.findLast(([start]) => ms(start) <= ms(birth))![1];
}

/** Live births in Korea by year — 통계청 출생통계 (current revised series, cross-checked with KOSIS-cited tables). */
const BIRTHS: Record<number, number> = {
  1980: 862835, 1981: 867409, 1982: 848312, 1983: 769155, 1984: 674793, 1985: 655489, 1986: 636019, 1987: 623831,
  1988: 633092, 1989: 639431, 1990: 649738, 1991: 709275, 1992: 730678, 1993: 715826, 1994: 721185, 1995: 715020,
  1996: 691226, 1997: 675394, 1998: 641594, 1999: 620668, 2000: 640089, 2001: 559934, 2002: 496911, 2003: 495036,
  2004: 476958, 2005: 438707, 2006: 451759, 2007: 496822, 2008: 465892, 2009: 444849, 2010: 470171,
};
/** "약 72만" — how many babies were born in Korea that year (1980–2010), else null. */
export const sameYearBirths = (y: number) => (BIRTHS[y] ? `약 ${Math.round(BIRTHS[y] / 1e4)}만` : null);

/**
 * Bright stars visible from Korea, distance in light-years (Hipparcos/Gaia values as listed on Wikipedia).
 * Korean traditional names only where well established.
 */
const STARS: { name: string; ly: number }[] = [
  { name: "시리우스(천랑성)", ly: 8.6 }, { name: "프로키온", ly: 11.5 }, { name: "알타이르(견우성)", ly: 16.7 },
  { name: "베가(직녀성)", ly: 25.0 }, { name: "포말하우트", ly: 25.1 }, { name: "폴룩스", ly: 33.8 },
  { name: "데네볼라", ly: 35.9 }, { name: "아크투루스(대각성)", ly: 36.7 }, { name: "카펠라", ly: 42.9 },
  { name: "라스알하게", ly: 48.6 }, { name: "카스토르", ly: 51 }, { name: "알데바란", ly: 65 },
  { name: "레굴루스", ly: 79 },
];

/** The star whose light, seen tonight, left it closest to the year you were born. */
export function birthdayStar(ageYears: number) {
  const star = STARS.reduce((best, s) => (Math.abs(s.ly - ageYears) < Math.abs(best.ly - ageYears) ? s : best), STARS[0]);
  // Light left the star `ly` years ago → you were (age - ly) years old then.
  return { ...star, leftAtAge: Math.round(ageYears - star.ly) };
}

/* Sun: low-precision solar position (Meeus ch. 25 / NOAA), good to ~0.01° and ~1 min for 1900–2100. */
const RAD = Math.PI / 180;
function sun(t: number) {
  const T = (t / DAY + 2440587.5 - 2451545) / 36525;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const e = 0.016708634 - 0.000042037 * T;
  const C = (1.914602 - 0.004817 * T) * Math.sin(M * RAD) + 0.019993 * Math.sin(2 * M * RAD) + 0.000289 * Math.sin(3 * M * RAD);
  const om = 125.04 - 1934.136 * T;
  const lambda = L0 + C - 0.00569 - 0.00478 * Math.sin(om * RAD);
  const eps = 23.439291 - 0.0130042 * T + 0.00256 * Math.cos(om * RAD);
  const y = Math.tan((eps / 2) * RAD) ** 2;
  const eqMin = (4 / RAD) * (y * Math.sin(2 * L0 * RAD) - 2 * e * Math.sin(M * RAD) + 4 * e * y * Math.sin(M * RAD) * Math.cos(2 * L0 * RAD)
    - 0.5 * y * y * Math.sin(4 * L0 * RAD) - 1.25 * e * e * Math.sin(2 * M * RAD));
  return { lon: ((lambda % 360) + 360) % 360, dec: Math.asin(Math.sin(eps * RAD) * Math.sin(lambda * RAD)) / RAD, eqMin };
}

const TERMS = ["춘분", "청명", "곡우", "입하", "소만", "망종", "하지", "소서", "대서", "입추", "처서", "백로",
  "추분", "한로", "상강", "입동", "소설", "대설", "동지", "소한", "대한", "입춘", "우수", "경칩"];
/** 24절기 in effect on the date (KST): the term name and how many days since it began (0 = that very day). */
export function solarTerm(date: Ymd) {
  const termAt = (x: Ymd) => Math.floor(sun(ms(x) + 15 * 3_600_000).lon / 15); // end of the KST day
  const idx = termAt(date);
  let since = 0;
  while (termAt(ymd(ms(date) - (since + 1) * DAY)) === idx) since++;
  return { name: TERMS[idx], since };
}

const SEOUL = { lat: 37.5665, lon: 126.978 };
const hm = (t: number) =>
  new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(t);
/** Sunrise/sunset in Seoul on the date (clock time, so 1987–88 summer time included) and day length in minutes. */
export function seoulDaylight(date: Ymd) {
  // Iterate twice: the sun's position at the event itself, not at noon.
  const event = (sign: 1 | -1) => {
    let t = ms(date) + 3 * 3_600_000; // ≈ local noon in UTC
    for (let i = 0; i < 2; i++) {
      const s = sun(t);
      const cosH = (Math.cos(90.833 * RAD) - Math.sin(SEOUL.lat * RAD) * Math.sin(s.dec * RAD)) / (Math.cos(SEOUL.lat * RAD) * Math.cos(s.dec * RAD));
      const minutes = 720 - 4 * SEOUL.lon - s.eqMin + sign * 4 * (Math.acos(cosH) / RAD);
      t = ms(date) + Math.round(minutes) * 60_000;
    }
    return t;
  };
  const rise = event(-1), set = event(1);
  return { rise: hm(rise), set: hm(set), minutes: Math.round((set - rise) / 60_000) };
}

const dated = (xs: [string, number][]) =>
  xs.map(([s, won]): [Ymd, number] => { const [y, m, d] = s.split("-").map(Number); return [{ y, m, d }, won]; });
/**
 * Public prices then vs now: [effective date, won]. Only spans confirmed against official tables:
 * 서울시 대중교통요금 현황 (news.seoul.go.kr/traffic/archives/345; cash fares until 2003, card fares from 2004-07),
 * 우정사업본부 우편요금 조정 연혁 (koreapost.go.kr 4303) + 서울신문 1997-08-15 (150 → 170 원).
 */
const PRICES: { item: string; basis: string; rows: [Ymd, number][] }[] = [
  {
    item: "지하철 한 번", basis: "서울 기본운임",
    rows: dated([["1986-12-29", 200], ["1990-12-31", 250], ["1993-02-10", 300], ["1994-01-15", 350], ["1995-11-20", 400],
      ["1997-07-04", 450], ["1999-01-18", 500], ["2000-09-01", 600], ["2003-03-10", 700], ["2004-07-01", 800],
      ["2007-04-01", 900], ["2012-02-25", 1050], ["2015-06-27", 1250], ["2023-10-07", 1400], ["2025-06-28", 1550]]),
  },
  {
    item: "시내버스 한 번", basis: "서울 일반버스",
    rows: dated([["1995-03-20", 320], ["1995-07-15", 340], ["1996-07-01", 400], ["1997-05-26", 430], ["1998-01-15", 500],
      ["2000-07-01", 600], ["2003-03-10", 700], ["2004-07-01", 800], ["2007-04-01", 900], ["2012-02-25", 1050],
      ["2015-06-27", 1200], ["2023-08-12", 1500]]),
  },
  {
    item: "편지 한 통", basis: "보통우편 25g",
    rows: dated([["1997-09-01", 170], ["2002-01-15", 190], ["2004-11-01", 220], ["2006-11-01", 250], ["2011-10-01", 270],
      ["2013-08-01", 300], ["2017-04-01", 330], ["2019-05-01", 380], ["2021-09-01", 430], ["2026-07-01", 500]]),
  },
];
const priceOn = (rows: [Ymd, number][], at: Ymd) => rows.findLast(([start]) => ms(start) <= ms(at))?.[1] ?? null;
/** Prices in effect on the birth date vs today; items with no confirmed price for the birth date are left out. */
export function pricesThenNow(birth: Ymd, today: Ymd) {
  return PRICES.flatMap(({ item, basis, rows }) => {
    const atBirth = priceOn(rows, birth);
    return atBirth === null ? [] : [{ item, basis, atBirth, now: priceOn(rows, today)! }];
  });
}
