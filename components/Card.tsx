// import Link from "next/link"; // 나도 생일 카드 만들기 버튼 복구 시 함께 해제
import type { ReactNode } from "react";
import type { Card } from "@/lib/card";
import { describe } from "@/lib/copy";
import { paletteVars } from "@/lib/themes";
import { Scene, SeasonIcon } from "./Scene";
import { Cake, CardOpening, CountUp, Particles } from "./client";

const pad = (n: number) => String(n).padStart(2, "0");
const ymd = ({ y, m, d }: { y: number; m: number; d: number }) => `${y}.${pad(m)}.${pad(d)}`;

const ytSearch = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

function Moon({ illum, waxing }: Readonly<{ illum: number; waxing: boolean }>) {
  const r = 22, cx = 24, cy = 24, rx = r * Math.abs(1 - 2 * illum);
  // Lit limb is on the right while waxing; the terminator bulges toward it for a crescent, away for a gibbous.
  const limb = waxing ? 1 : 0;
  const terminator = waxing === illum < 0.5 ? 0 : 1;
  const lit = `M${cx} ${cy - r}A${r} ${r} 0 0 ${limb} ${cx} ${cy + r}A${rx} ${r} 0 0 ${terminator} ${cx} ${cy - r}Z`;
  return (
    <svg width="40" height="40" viewBox="0 0 48 48" aria-hidden>
      <circle cx={cx} cy={cy} r={r} fill="#3A4470" />
      <path d={lit} fill="#FFE9A8" />
    </svg>
  );
}

function Tape({ className }: Readonly<{ className: string }>) {
  return <span aria-hidden className={`tape absolute h-7 w-24 ${className}`} />;
}

/** Postage stamp: perforated paper edge around a colored panel. */
function Stamp({ fill, className = "", children }: Readonly<{ fill: string; className?: string; children: ReactNode }>) {
  return (
    <div className={`drop-shadow-[0_6px_10px_rgb(40_20_30/.18)] ${className}`}>
      <div className="stamp bg-paper">
        <div className="flex h-full flex-col items-center justify-center gap-1 px-2 py-3 text-center" style={{ background: fill }}>
          {children}
        </div>
      </div>
    </div>
  );
}

/** "심장이 뛴 횟수 (분당 70회 기준)" → ["심장이 뛴 횟수", "분당 70회 기준"] */
const splitBasis = (label: string) => /^([^(]+) \(([^)]+)\)$/.exec(label)?.slice(1) ?? [label];

function ReceiptRow({ label, basis, value }: Readonly<{ label: string; basis?: string; value: string }>) {
  return (
    <li className="flex items-start justify-between gap-4">
      <span className="flex flex-col text-sm leading-snug">
        {label}
        {basis && <span className="text-xs text-muted">{basis}</span>}
      </span>
      <span className="shrink-0 text-[15px] font-bold whitespace-nowrap">{value}</span>
    </li>
  );
}

export function CardView({ card }: Readonly<{ card: Card }>) {
  const { input, palette: p, tone, celebrated: c, extras: ex } = card;
  const { y, m, d } = input.birth;
  const name = input.name;
  const say = (casual: string, polite: string) => (tone === "polite" ? polite : casual);
  const greeting = tone === "polite" ? <>{name}님,<br />생일 축하해요</> : <>생일 축하해,<br />{name}</>;
  const doodle = (pos: string) => (
    <svg aria-hidden className={`absolute rotate-12 ${pos}`} width="44" height="40" viewBox="0 0 44 40" fill="none" stroke="var(--accent)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 36C10 27 3 20 4 12c1-6 8-9 13-5 2 2 4 4 5 7 1-3 3-6 6-8 5-3 12 0 12 7 0 8-8 15-18 23" />
      <path d="M33 3l1 4M39 6l-3 3M41 13h-4" />
    </svg>
  );

  return (
    <main style={paletteVars(p)} className="min-h-svh bg-desk text-desk-ink">
      {/* Paint the page background in the season color too (overscroll areas). */}
      <style>{`body{background:${p.desk}}`}</style>
      <CardOpening
        heroStyle={{ background: `linear-gradient(${p.sky}, ${p.skyEnd})`, ["--desk" as string]: p.skyEnd, ["--desk-ink" as string]: p.skyInk, ["--desk-muted" as string]: p.skyMuted }}
        backdrop={<><Scene season={card.season} palette={p} /><Particles items={card.particles} /></>}
        variant={card.envelope}
        arrival={describe(input)}
        to={say(`To. ${name}`, `${name}님께`)}
        stamp={
          <Stamp fill="var(--pop)" className="w-[78px]">
            <SeasonIcon season={card.season} />
            <span className="font-hand text-[21px] leading-none font-bold text-accent-ink">{pad(m)}.{pad(d)}</span>
            <span className="text-[10px] font-semibold text-ink">{y}</span>
          </Stamp>
        }
        sticker={card.isToday && (
          <span className="absolute -top-4 -left-3 z-[6] -rotate-6 rounded-full bg-pop px-3.5 py-1 font-hand text-lg font-bold text-ink shadow-paper">
            {say("오늘 생일!", "오늘이 생일이에요")}
          </span>
        )}
        peek={
          <div className="flex h-full flex-col">
            <h1 className="font-hand text-[34px] leading-[1.1] font-bold">{greeting}</h1>
            {doodle("top-6 right-6")}
            <p className="mt-auto text-[13px] text-muted">{ymd(input.birth)} {card.weekday}, {card.seasonLabel}에 태어난 날</p>
          </div>
        }
        letter={
          <div className="relative -rotate-[.6deg] bg-paper px-7 pt-10 pb-8 text-ink shadow-paper">
            <Tape className="-top-3 -left-4 -rotate-[30deg]" />
            <Tape className="-top-3 -right-4 rotate-[30deg]" />
            {doodle("top-9 right-6")}
            <h1 className="font-hand text-[40px] leading-[1.08] font-bold">{greeting}</h1>
            <p className="mt-3 text-[15px] leading-relaxed whitespace-pre-line text-muted">{card.heroSub}</p>
            <p className="ruled mt-5 font-hand text-[22px] leading-[36px] whitespace-pre-line">{card.letter}</p>
            {input.from && <p className="mt-4 text-right font-hand text-[24px] font-bold">{say(`From. ${input.from}`, `${input.from} 드림`)}</p>}
            <p className="mt-3 text-right text-xs text-muted tabular-nums">{ymd(c)}, {card.age}번째 생일에</p>
          </div>
        }
        rest={
          <div className="mx-auto max-w-[480px] overflow-hidden">
            <p className="px-6 pt-4 text-center font-hand text-[26px] font-bold">{say("편지 말고 몇 가지 더 넣어 뒀어", "편지 말고 몇 가지 더 넣어 두었어요")}</p>

            {/* 2. Birthday receipt */}
            <section className="px-6 pt-8 pb-12">
              <div className="relative mx-auto max-w-[360px] drop-shadow-[0_10px_18px_rgb(40_20_30/.16)]">
                <Tape className="-top-3 left-1/2 z-10 -translate-x-1/2 -rotate-3" />
                <div className="receipt bg-paper px-6 pt-9 pb-12 text-ink tabular-nums">
                  <h2 className="text-center font-hand text-[30px] leading-tight font-bold">{say(`${name}의 생일 영수증`, `${name}님의 생일 영수증`)}</h2>
                  <p className="mt-1 text-center text-xs text-muted">{ymd(input.birth)} ~ {ymd(c)}</p>
                  <div className="my-5 border-t-2 border-dashed border-line" />
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm">{say("세상에 온 지", "세상에 오신 지")}</span>
                    <span className="text-[30px] leading-none font-extrabold text-accent-ink">
                      <CountUp value={card.days} /><span className="text-base font-bold">일</span>
                    </span>
                  </div>
                  <div className="my-5 border-t-2 border-dashed border-line" />
                  <ul className="flex flex-col gap-3.5">
                    {card.stats.map((s) => {
                      const [label, basis] = splitBasis(s.label);
                      return <ReceiptRow key={s.label} label={label} basis={basis} value={`${s.value} ${s.unit}`} />;
                    })}
                  </ul>
                  {(ex.births || ex.minWage) && (
                    <>
                      <div className="my-5 border-t-2 border-dashed border-line" />
                      <ul className="flex flex-col gap-3.5">
                        {ex.births && <ReceiptRow label={`${y}년에 같이 태어난 아기`} basis="통계청 출생통계" value={`${ex.births} 명`} />}
                        {ex.minWage && <ReceiptRow label="태어난 날의 최저시급" basis={ex.minWage.includes("~") ? "한 시간 일하면, 업종별로 달랐음" : "한 시간 일하면"} value={`${ex.minWage} 원`} />}
                      </ul>
                    </>
                  )}
                  <div className="mt-5 mb-4 border-t-4 border-double border-line" />
                  <div className="flex items-baseline justify-between text-base font-extrabold">
                    <span>합계</span>
                    <span>{card.age}번째 생일</span>
                  </div>
                  <p className="mt-8 text-center font-hand text-[22px] leading-snug font-bold whitespace-pre-line">
                    {say(`그동안 지구는\n태양을 ${card.age}바퀴 돌았어`, `그동안 지구는\n태양을 ${card.age}바퀴 돌았어요`)}
                  </p>
                  <div aria-hidden className="barcode mx-auto mt-6 h-11 w-44 text-ink" />
                </div>
              </div>
            </section>

            {/* 3. The day itself, as a sheet of stamps */}
            <section className="px-6 pt-4 pb-14">
              <h2 className="mb-7 text-center font-hand text-[30px] font-bold">{name}의 그날</h2>
              <div className="mx-auto grid max-w-[360px] grid-cols-2 gap-x-5 gap-y-6">
                <Stamp fill="var(--accent)" className="-rotate-2">
                  <span className="text-xs font-semibold text-paper/85">띠</span>
                  <span className="font-hand text-[30px] leading-none font-bold text-paper">{card.ddi.animal}띠</span>
                  <span className="text-[11px] text-paper/85">{card.ddi.ganji}년, 설날 기준</span>
                </Stamp>
                <Stamp fill="color-mix(in srgb, var(--line) 45%, var(--paper))" className="mt-3 rotate-[1.5deg]">
                  <span className="text-xs font-semibold text-muted">별자리</span>
                  <span className="font-hand text-[30px] leading-none font-bold text-ink">{card.sign}</span>
                  <span className="text-[11px] text-muted">{m}월 {d}일생</span>
                </Stamp>
                <Stamp fill="var(--pop)" className="rotate-1">
                  <span className="text-xs font-semibold text-ink/70">탄생석</span>
                  <span className="font-hand text-[30px] leading-none font-bold text-ink">{card.stone[0]}</span>
                  <span className="text-[11px] text-ink/70">{m}월, {card.stone[1]}</span>
                </Stamp>
                <Stamp fill="#26305C" className="mt-3 -rotate-[1.5deg]">
                  <Moon illum={card.moon.illum} waxing={card.moon.waxing} />
                  <span className="font-hand text-[24px] leading-none font-bold text-white">{card.moon.name}</span>
                  <span className="text-[11px] text-white/75">{say("네가 태어난 밤의 달", "태어나신 밤의 달")}</span>
                </Stamp>
                <Stamp fill="var(--accent-ink)" className="rotate-[1.5deg]">
                  <span className="text-xs font-semibold text-paper/80">절기</span>
                  <span className="font-hand text-[30px] leading-none font-bold text-paper">{ex.term.name}</span>
                  <span className="text-[11px] text-paper/80">{ex.term.since === 0 ? "절기가 바뀐 바로 그날" : `시작되고 ${ex.term.since}일 뒤`}</span>
                </Stamp>
                <Stamp fill="color-mix(in srgb, var(--pop) 55%, var(--paper))" className="mt-3 -rotate-1">
                  <span className="text-xs font-semibold text-ink/70">그날 서울의 낮</span>
                  <span className="font-hand text-[26px] leading-none font-bold text-ink">
                    {Math.floor(ex.daylight.minutes / 60)}시간 {ex.daylight.minutes % 60}분
                  </span>
                  <span className="text-[11px] text-ink/70">해 뜸 {ex.daylight.rise}, 해 짐 {ex.daylight.set}</span>
                </Stamp>
              </div>
            </section>

            {/* 3b. Planet ages + the star whose light left around the birth year */}
            <section className="px-6 pt-2 pb-14">
              <div className="relative mx-auto max-w-[360px] rotate-[.8deg] rounded-sm bg-[#26305C] px-6 pt-9 pb-7 text-white shadow-paper">
                <Tape className="-top-3 right-8 rotate-6" />
                <h2 className="font-hand text-[30px] leading-tight font-bold">{say("다른 행성에서라면", "다른 행성에서라면")}</h2>
                <p className="mt-1 text-sm text-white/75">{say(`이번 생일에 너는 몇 살일까`, `이번 생일에 몇 살이실까요`)}</p>
                <ul className="mt-5 grid grid-cols-5 gap-1 text-center tabular-nums">
                  {ex.planets.ages.map((pl) => (
                    <li key={pl.name} className="flex flex-col items-center gap-1">
                      <span className="text-xs text-white/70">{pl.name}</span>
                      <span className="font-hand text-[24px] leading-none font-bold">{pl.age.toFixed(1)}</span>
                      <span className="text-[11px] text-white/70">살</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-sm leading-relaxed text-white/85">
                  {say("다음 화성 생일은", "다음 화성 생일은")} <strong className="text-pop">{ymd(ex.planets.nextMars)}</strong>, {say(`화성 나이 ${ex.planets.marsBirthdayNo}살이 되는 날이야`, `화성 나이 ${ex.planets.marsBirthdayNo}살이 되는 날이에요`)}
                </p>
                <div className="my-5 border-t border-dashed border-white/30" />
                <p className="text-xs text-white/70">{say(`${name}의 별`, `${name}님의 별`)}</p>
                <p className="font-hand text-[28px] leading-tight font-bold text-pop">{ex.star.name}</p>
                <p className="mt-1 text-sm leading-relaxed text-white/85">
                  {(() => {
                    const l = ex.star.leftAtAge;
                    let when = say("네가 태어난 해", "태어나신 해");
                    if (l < 0) when = say(`네가 태어나기 ${-l}년 전`, `태어나시기 ${-l}년 전`);
                    else if (l > 0) when = say(`네가 ${l}살 때`, `${l}살 때`);
                    return say(`지금 지구에 닿는 이 별빛은 ${ex.star.ly}광년을 날아왔어. ${when} 출발한 빛이야.`, `지금 지구에 닿는 이 별빛은 ${ex.star.ly}광년을 날아왔어요. ${when} 출발한 빛이에요.`);
                  })()}
                </p>
              </div>
            </section>

            {/* 4–5. Birth year (1980–2010 only) */}
            {card.facts && (
              <section className="flex flex-col gap-12 px-6 pt-2 pb-12">
                <div className="relative mx-auto w-full max-w-[380px] rounded-sm bg-paper text-ink shadow-paper">
                  <Tape className="-top-3 left-6 -rotate-6" />
                  <div className="grid-paper rounded-sm px-6 pt-9 pb-8">
                    <h2 className="font-hand text-[32px] leading-tight font-bold">{y}년, 그해의 세상</h2>
                    <p className="mt-1 text-sm text-muted">{say("네가 태어난 해엔 이런 일들이 있었어", "태어나신 해엔 이런 일들이 있었어요")}</p>
                    <ol className="mt-6 flex flex-col gap-5">
                      {card.facts.events.map((e) =>
                        "isBirth" in e ? (
                          <li key="birth" className="grid grid-cols-[52px_1fr] items-baseline">
                            <span className="font-hand text-[24px] font-bold text-accent-ink">{m}월</span>
                            <span className="flex flex-col gap-0.5">
                              <strong className="font-hand text-[28px] leading-tight font-bold"><span className="highlight px-1">{say(`${name} 태어남`, `${name}님 태어남`)}</span></strong>
                              <span className="text-sm text-muted">{d}일 {card.weekday}</span>
                            </span>
                          </li>
                        ) : (
                          <li key={e.title} className="grid grid-cols-[52px_1fr] items-baseline">
                            <span className="font-hand text-[24px] font-bold text-accent-ink">{e.m}월</span>
                            <span className="flex flex-col gap-1">
                              <strong className="text-[15px] font-bold">{e.title}</strong>
                              <span className="text-sm leading-relaxed text-muted">{e.desc}</span>
                            </span>
                          </li>
                        ),
                      )}
                    </ol>
                  </div>
                </div>

                <div className="mx-auto w-full max-w-[360px]">
                  {/* cassette */}
                  <div aria-hidden className="relative mx-auto h-[150px] w-[240px] rounded-2xl bg-accent p-3 shadow-paper">
                    <div className="flex h-[92px] flex-col items-center rounded-lg bg-paper pt-2">
                      <span className="font-hand text-[18px] leading-none font-bold text-ink">{y} 그해의 노래</span>
                      <div className="mt-2.5 flex h-11 w-[150px] items-center justify-between rounded-full bg-ink px-2.5">
                        <span className="size-7 rounded-full border-[5px] border-dotted border-paper bg-ink" />
                        <span className="h-5 w-12 rounded-sm bg-[#8a6a5a]/60" />
                        <span className="size-7 rounded-full border-[5px] border-dotted border-paper bg-ink" />
                      </div>
                    </div>
                    <div className="absolute bottom-0 left-1/2 h-8 w-[150px] -translate-x-1/2 rounded-t-xl bg-accent-ink" />
                  </div>
                  <ol className="mt-6 flex flex-col rounded-sm bg-paper px-5 py-2 text-ink shadow-paper">
                    {card.facts.songs.map((s, i) => (
                      <li key={s.title} className="border-b border-dashed border-line last:border-0">
                        <a
                          href={ytSearch([s.artist, s.title].join(" "))}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex min-h-[60px] items-center gap-3 py-2 text-ink no-underline"
                        >
                          <span className="w-7 font-hand text-[20px] font-bold text-accent-ink">A{i + 1}</span>
                          <span className="flex flex-1 flex-col">
                            <strong className="text-[15px] font-bold">{s.title}</strong>
                            <span className="text-[13px] text-muted">{s.artist}</span>
                          </span>
                          <span className="flex items-center gap-1 rounded-full bg-pop px-3 py-1.5 text-xs font-bold text-ink">
                            <svg aria-hidden width="10" height="10" viewBox="0 0 10 10" fill="currentColor"><path d="M2 1l7 4-7 4z" /></svg>
                            듣기
                          </span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              </section>
            )}

            {/* 5a. Price tags: what things cost on the birth date vs now */}
            {ex.prices.length > 0 && (
              <section className="px-6 pt-2 pb-14">
                <h2 className="text-center font-hand text-[30px] leading-tight font-bold">{say("태어난 날엔 이 값이었어", "태어나신 날엔 이 값이었어요")}</h2>
                <p className="mt-1 text-center text-sm text-desk-muted">서울 기준, 지금 값과 함께</p>
                <div className="relative mx-auto mt-6 max-w-[360px]">
                  <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-desk-ink/35" />
                  <ul className="flex justify-center gap-3">
                    {ex.prices.map((p, i) => (
                      <li key={p.item} className={`relative flex flex-col items-center ${["-rotate-3", "rotate-2", "-rotate-1"][i]}`} style={{ paddingTop: [16, 26, 18][i] }}>
                        <span aria-hidden className="absolute top-0 left-1/2 w-px bg-desk-ink/35" style={{ height: [16, 26, 18][i] + 14 }} />
                        <div className="drop-shadow-[0_6px_10px_rgb(40_20_30/.18)]">
                          <div className="tag flex w-[104px] flex-col items-center bg-paper px-2 pt-8 pb-4 text-center text-ink tabular-nums">
                            <span aria-hidden className="absolute top-3 left-1/2 size-3 -translate-x-1/2 rounded-full bg-desk shadow-[inset_0_1px_2px_rgb(0_0_0/.25)]" />
                            <span className="text-xs font-semibold text-muted">{p.item}</span>
                            <span className="mt-1 font-hand text-[30px] leading-none font-bold text-accent-ink">{p.then.toLocaleString("ko-KR")}원</span>
                            <span className="mt-3 w-full border-t border-dashed border-line pt-2 text-[11px] text-muted">지금 {p.now.toLocaleString("ko-KR")}원</span>
                            <span className="mt-0.5 text-[10px] leading-tight text-muted">{p.basis}</span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            )}

            {/* 5b. How old you were then + upcoming day-count milestones */}
            {(ex.moments.length > 0 || ex.milestones.length > 0) && (
              <section className="px-6 pt-2 pb-14">
                <div className="relative mx-auto max-w-[380px] -rotate-[.5deg] bg-paper px-7 pt-10 pb-8 text-ink shadow-paper">
                  <Tape className="-top-3 left-1/2 -translate-x-1/2 rotate-2" />
                  {ex.moments.length > 0 && (
                    <>
                      <h2 className="font-hand text-[30px] leading-tight font-bold">{say("그때 넌 몇 살이었을까", "그때 몇 살이셨을까요")}</h2>
                      <ol className="mt-4 flex flex-col">
                        {ex.moments.map((mo) => (
                          <li key={mo.text} className="flex items-center justify-between gap-4 border-b border-dashed border-line py-3 last:border-0">
                            <span className="flex flex-col gap-0.5">
                              <span className="text-xs text-muted tabular-nums">{mo.date.y}년</span>
                              <span className="text-[15px] leading-snug">{mo.text}</span>
                            </span>
                            <span className="shrink-0 font-hand text-[26px] font-bold text-accent-ink">{mo.age === 0 ? "아기" : `${mo.age}살`}</span>
                          </li>
                        ))}
                      </ol>
                    </>
                  )}
                  {ex.milestones.length > 0 && (
                    <>
                      <h2 className="mt-8 font-hand text-[30px] leading-tight font-bold first:mt-0">{say("곧 다가오는 날", "곧 다가오는 날")}</h2>
                      <ul className="mt-4 flex flex-col gap-3 tabular-nums">
                        {ex.milestones.map((ms) => (
                          <li key={ms.label} className="flex items-center justify-between gap-4">
                            <span className="flex flex-col gap-0.5">
                              <strong className="text-[15px] font-bold">{say(`세상에 온 지 ${ms.label}`, `세상에 오신 지 ${ms.label}`)}</strong>
                              <span className="text-xs text-muted">{ymd(ms.date)}{ms.approx ? " 무렵" : ""}</span>
                            </span>
                            <span className="shrink-0 rounded-full bg-pop px-3 py-1 text-sm font-bold">{ms.dday === 0 ? "오늘!" : `D-${ms.dday}`}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              </section>
            )}

            {/* 6. Cake: the last thing in the envelope, mirroring "편지 말고 몇 가지 더 넣어 뒀어" */}
            <p className="px-6 pt-2 text-center font-hand text-[26px] leading-snug font-bold whitespace-pre-line">{say("케이크는 봉투에 안 들어가서\n그려 넣었어", "케이크는 봉투에 안 들어가서\n그려 넣었어요")}</p>
            <Cake before={card.cake.before} after={card.cake.after} />

            {/* 나도 생일 카드 만들기 — 잠시 숨김
            <div className="px-6 pb-16">
              <Link href="/" className="flex min-h-[50px] items-center justify-center rounded-full border-2 border-desk-ink text-[15px] font-semibold text-desk-ink no-underline">
                {say("나도 생일 카드 만들기", "생일 카드 만들어 보기")}
              </Link>
            </div>
            */}
          </div>
        }
      />
    </main>
  );
}
