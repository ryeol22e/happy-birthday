// Self-check for extras. Run: node lib/extras.check.ts
import assert from "node:assert/strict";
import { minWageOn, momentsSince, planetAges, pricesThenNow, seoulDaylight, solarTerm, upcomingMilestones } from "./extras.ts";

const b = { y: 1995, m: 4, d: 12 };
const p = planetAges(b, { y: 2026, m: 4, d: 12 }, { y: 2026, m: 12, d: 7 });
assert.equal(p.ages.find((x) => x.name === "화성")!.age.toFixed(1), "16.5");
assert.ok(p.nextMars.y >= 2026);

// 10,000th day of a 1995-04-12 baby (birth day = day 1) is 2022-08-27.
const m = upcomingMilestones(b, { y: 2022, m: 8, d: 1 }, 1)[0];
assert.deepEqual([m.label, m.date, m.dday], ["10,000번째 날", { y: 2022, m: 8, d: 27 }, 26]);

assert.equal(minWageOn({ y: 1995, m: 4, d: 12 }), "1,170");
assert.equal(minWageOn({ y: 1995, m: 9, d: 1 }), "1,275");
assert.equal(minWageOn({ y: 1987, m: 5, d: 1 }), null);
assert.equal(minWageOn({ y: 2011, m: 5, d: 1 }), null);

const ms = momentsSince(b, { y: 2026, m: 12, d: 7 }, () => 0.5, 3);
assert.equal(ms.length, 3);
assert.ok(ms.every((x) => x.age >= 0 && x.date.y > 1995));
assert.equal(momentsSince({ y: 1995, m: 4, d: 12 }, { y: 2026, m: 1, d: 1 }, Math.random, 99).find((x) => x.date.y === 2002)?.age, 7);

console.log("extras.check: ok");

const { sameYearBirths, birthdayStar } = await import("./extras.ts");
assert.equal(sameYearBirths(1995), "약 72만");
assert.equal(sameYearBirths(1979), null);
assert.equal(birthdayStar(31).name, "폴룩스");
assert.equal(birthdayStar(16).name, "알타이르(견우성)");
assert.equal(birthdayStar(25).leftAtAge, 0);
console.log("extras.check (births, stars): ok");

// 절기 (KASI): 1995 청명 4/5, 2026 하지 6/21, 2026 입춘 2/4, 2025 동지 12/22.
assert.deepEqual(solarTerm({ y: 1995, m: 4, d: 12 }), { name: "청명", since: 7 });
assert.deepEqual(solarTerm({ y: 2026, m: 6, d: 21 }), { name: "하지", since: 0 });
assert.deepEqual(solarTerm({ y: 2026, m: 2, d: 3 }), { name: "대한", since: 14 });
assert.deepEqual(solarTerm({ y: 2026, m: 2, d: 4 }), { name: "입춘", since: 0 });
assert.deepEqual(solarTerm({ y: 2025, m: 12, d: 22 }), { name: "동지", since: 0 });
// Seoul sun (KASI tables, ±1 min): summer solstice 05:11/19:57.
assert.deepEqual(seoulDaylight({ y: 2026, m: 6, d: 21 }), { rise: "05:11", set: "19:57", minutes: 886 });
// 1988 summer time: clocks one hour ahead.
assert.equal(seoulDaylight({ y: 1988, m: 7, d: 1 }).rise, "06:14");
console.log("extras.check (sun): ok");

assert.deepEqual(pricesThenNow({ y: 1995, m: 4, d: 12 }, { y: 2026, m: 12, d: 7 }).map((p) => [p.item, p.atBirth, p.now]), [
  ["지하철 한 번", 350, 1550], ["시내버스 한 번", 320, 1500],
]);
assert.equal(pricesThenNow({ y: 1985, m: 1, d: 1 }, { y: 2026, m: 12, d: 7 }).length, 0);
assert.deepEqual(pricesThenNow({ y: 2026, m: 6, d: 30 }, { y: 2026, m: 7, d: 1 }).at(-1), { item: "편지 한 통", basis: "보통우편 25g", atBirth: 430, now: 500 });
console.log("extras.check (prices): ok");
