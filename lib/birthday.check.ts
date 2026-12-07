// Self-check for date logic. Run: node lib/birthday.check.ts
import assert from "node:assert/strict";
import {
  celebratedBirthday, daysBetween, moonAge, moonPhase, parseCardInput, seasonOf, seededRandom, starSign,
  weekdayOf, zodiacAnimal,
} from "./birthday.ts";

// 띠 follows 설날, not Jan 1.
assert.equal(zodiacAnimal(1995, 1, 15).animal, "개");
assert.equal(zodiacAnimal(1995, 4, 12).animal, "돼지");
assert.equal(zodiacAnimal(1988, 2, 17).ganji, "정묘");
assert.equal(zodiacAnimal(1988, 2, 18).ganji, "무진");

assert.equal(weekdayOf(1995, 4, 12), "수요일");
assert.equal(starSign(4, 12), "양자리");
assert.equal(starSign(4, 20), "황소자리");
assert.equal(starSign(12, 25), "염소자리");
assert.equal(seasonOf(2), "winter");
assert.equal(seasonOf(12), "winter");

// Nearest occurrence: sent 3 days early or 3 days late → same birthday.
assert.deepEqual(celebratedBirthday({ y: 1995, m: 4, d: 12 }, { y: 2026, m: 4, d: 9 }), { y: 2026, m: 4, d: 12 });
assert.deepEqual(celebratedBirthday({ y: 1995, m: 1, d: 2 }, { y: 2026, m: 12, d: 30 }), { y: 2027, m: 1, d: 2 });
assert.deepEqual(celebratedBirthday({ y: 2000, m: 2, d: 29 }, { y: 2026, m: 3, d: 1 }), { y: 2026, m: 2, d: 28 });
assert.equal(daysBetween({ y: 1995, m: 4, d: 12 }, { y: 2026, m: 4, d: 12 }), 11323);

// Known moons: 2024-04-08 total solar eclipse (new), 2024-04-24 full moon.
assert.equal(moonPhase(moonAge(2024, 4, 8)).name, "삭(새달)");
assert.equal(moonPhase(moonAge(2024, 4, 24)).name, "보름달");

// Input validation.
assert.equal(parseCardInput({ name: "하린", birth: "1995-02-30" }, 2026), null);
for (const birth of ["1995-02-03", "1995.02.03", "19950203"])
  assert.deepEqual(parseCardInput({ name: "하린", birth }, 2026)?.birth, { y: 1995, m: 2, d: 3 });
for (const birth of ["1995-02.03", "1995/02/03", "1995-2-3", "199502033"])
  assert.equal(parseCardInput({ name: "하린", birth }, 2026), null);
assert.equal(parseCardInput({ name: "  ", birth: "1995-02-03" }, 2026), null);
assert.equal(parseCardInput({ name: "하린", birth: "2030-01-01" }, 2026), null);
assert.equal(parseCardInput({ name: "a\u0000b".repeat(10), birth: "1995-02-03" }, 2026)?.name.length, 20);
assert.equal(parseCardInput({ name: "하린", birth: "1995-02-03", tone: "x" }, 2026)?.tone, "casual");

// Seeded RNG is deterministic.
assert.equal(seededRandom("a")(), seededRandom("a")());
assert.notEqual(seededRandom("a|2026")(), seededRandom("a|2027")());

console.log("birthday.check: ok");

// Stat pool: exact counts.
const { STATS } = await import("./copy.ts");
const ctx = { days: 11323, age: 31, birth: { y: 1995, m: 4, d: 12 }, until: { y: 2026, m: 4, d: 12 } };
const all = STATS.map((f) => f(ctx)).filter((s) => s !== null);
const by = (label: string) => all.find((s) => s.label.startsWith(label))?.value;
assert.equal(by("먹은 밥"), "33,969");
assert.equal(by("지금까지 불어 끈"), "496");
assert.equal(by("맞이한 크리스마스"), "31");
assert.equal(by("4년마다"), "8"); // 1996…2024
assert.equal(STATS.map((f) => f({ ...ctx, birth: { y: 2025, m: 4, d: 1 }, until: { y: 2026, m: 4, d: 1 } })).filter(Boolean).length, STATS.length - 1);
console.log("stats.check: ok");
