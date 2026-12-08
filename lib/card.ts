import {
  type CardInput, BIRTHSTONES, celebratedBirthday, daysBetween, moonAge, moonPhase, pick, pickN,
  seasonOf, seededRandom, starSign, weekdayOf, zodiacAnimal,
} from "./birthday";
import { CAKE, HERO_SUB, LETTERS, STATS, t } from "./copy";
import { ENVELOPES, PALETTES, PARTICLES, PHOTOS, SEASON_LABEL, makeParticles } from "./themes";
import { YEARS } from "./years";
import { birthdayStar, minWageOn, momentsSince, planetAges, pricesThenNow, sameYearBirths, seoulDaylight, solarTerm, upcomingMilestones } from "./extras";

/** Always draws from rnd (later picks stay put); `override` = `?photo=1` preview param, used only if it names a photo. */
function pickPhoto(rnd: () => number, photos: string[], override?: string) {
  const seeded = pick(rnd, photos);
  return photos[Number(override) - 1] ?? seeded;
}

export function buildCard(input: CardInput, today: { y: number; m: number; d: number }, photoOverride?: string) {
  const { y, m, d } = input.birth;
  const season = seasonOf(m);
  const celebrated = celebratedBirthday(input.birth, today);
  const age = celebrated.y - y;
  const days = daysBetween(input.birth, celebrated);
  // Same name + birth + celebrated year → same card; next year → new combination.
  const rnd = seededRandom(`${input.name}|${y}-${m}-${d}|${celebrated.y}`);
  const tone = input.tone;
  const cake = pick(rnd, CAKE);
  const facts = YEARS[y];

  return {
    input, season, tone,
    palette: PALETTES[season],
    seasonLabel: SEASON_LABEL[season],
    celebrated, age, days,
    isToday: daysBetween(today, celebrated) === 0,
    weekday: weekdayOf(y, m, d),
    ddi: zodiacAnimal(y, m, d),
    sign: starSign(m, d),
    stone: BIRTHSTONES[m - 1],
    moon: moonPhase(moonAge(y, m, d)),
    heroSub: t(tone, pick(rnd, HERO_SUB[season])),
    letter: input.msg ?? t(tone, pick(rnd, LETTERS)),
    cake: { before: t(tone, cake.before).replace("{n}", String(age)), after: t(tone, cake.after) },
    stats: pickN(rnd, STATS.map((f) => f({ days, age, birth: input.birth, until: celebrated })).filter((s) => s !== null), 4),
    particles: makeParticles(pick(rnd, PARTICLES[season]), rnd),
    envelope: pick(rnd, ENVELOPES),
    // Must stay after every older rnd() pick, or already-sent cards change.
    extras: {
      planets: planetAges(input.birth, celebrated, today),
      milestones: upcomingMilestones(input.birth, today).filter((x) => x.dday <= 365),
      moments: momentsSince(input.birth, today, rnd),
      star: birthdayStar(age),
      births: sameYearBirths(y),
      minWage: minWageOn(input.birth),
      term: solarTerm(input.birth),
      daylight: seoulDaylight(input.birth),
      prices: pricesThenNow(input.birth, today),
    },
    // Last rnd() consumer: keep it after `extras`.
    photo: pickPhoto(rnd, PHOTOS[season], photoOverride),
    facts: facts && {
      events: [...facts.events, { m, title: "", desc: "", isBirth: true as const }].sort((a, b) => a.m - b.m),
      songs: facts.songs,
    },
  };
}

export type Card = ReturnType<typeof buildCard>;
