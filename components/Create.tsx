"use client";

import { useState } from "react";
import { seasonOf } from "@/lib/birthday";
import { PALETTES, SEASON_LABEL, paletteVars } from "@/lib/themes";
import { SeasonIcon } from "./Scene";

const field = "min-h-12 w-full rounded-xl border-2 border-line bg-paper px-4 text-base font-normal text-ink outline-none focus:border-accent";

export function Create({ initialName = "" }: Readonly<{ initialName?: string }>) {
  const [name, setName] = useState(initialName);
  const [birth, setBirth] = useState("");
  const [tone, setTone] = useState<"casual" | "polite">("casual");
  const [from, setFrom] = useState("");
  const [msg, setMsg] = useState("");
  const [copied, setCopied] = useState(false);

  const ready = name.trim() !== "" && /^\d{4}-\d{2}-\d{2}$/.test(birth);
  const month = ready ? Number(birth.slice(5, 7)) : 4;
  const season = seasonOf(month);
  const p = PALETTES[season];

  const qs = new URLSearchParams({ name: name.trim(), birth });
  if (tone === "polite") qs.set("tone", "polite");
  if (from.trim()) qs.set("from", from.trim());
  if (msg.trim()) qs.set("msg", msg.trim());
  const url = () => `${window.location.origin}/?${qs}`;

  async function copy() {
    await navigator.clipboard.writeText(url());
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }
  async function share() {
    if (navigator.share) await navigator.share({ title: `${name.trim()} 생일 카드`, url: url() }).catch(() => {});
    else await copy();
  }

  const who = name.trim() || "이름";
  return (
    <main style={paletteVars(p)} className="min-h-svh bg-desk text-desk-ink transition-colors duration-500">
      <style>{`body{background:${p.desk}}`}</style>
      <div className="mx-auto flex max-w-[480px] flex-col gap-8 px-6 py-14">
        <header className="flex flex-col gap-3">
          <h1 className="font-hand text-[40px] leading-tight font-bold">생일 카드 만들기</h1>
          <p className="text-[15px] leading-relaxed text-desk-muted">
            이름과 생일만 넣으면 태어난 계절과 그해 이야기가 담긴 카드가 만들어져요. 카드 내용은 해마다 새로 바뀌어요.
          </p>
        </header>

        {/* live preview: the sealed envelope the recipient will see */}
        <div aria-hidden className="relative mx-auto h-[180px] w-[280px] rounded-md bg-paper shadow-paper">
          <div className="absolute inset-x-0 top-0 h-[58%] drop-shadow-[0_2px_2px_rgb(40_20_30/.14)]">
            <div className="size-full" style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)", background: "radial-gradient(var(--pop) 3px, transparent 3.5px) 0 0 / 16px 16px, color-mix(in srgb, var(--paper) 93%, var(--ink))" }} />
          </div>
          <span className="absolute top-[58%] left-1/2 size-10 -translate-1/2 rounded-full bg-accent shadow-paper" />
          <span className="absolute bottom-4 left-5 max-w-[150px] truncate font-hand text-[26px] font-bold text-ink">
            {tone === "polite" ? `${who}님께` : `To. ${who}`}
          </span>
          <span className="absolute right-4 bottom-4 rotate-6 drop-shadow-[0_4px_6px_rgb(40_20_30/.18)]">
            <span className="stamp flex bg-paper">
              <span className="flex w-14 flex-col items-center bg-pop py-1.5">
                <SeasonIcon season={season} size={14} />
                <span className="font-hand text-lg leading-none font-bold text-accent-ink">{ready ? `${birth.slice(5, 7)}.${birth.slice(8)}` : "MM.DD"}</span>
                <span className="text-[9px] font-semibold text-ink">{ready ? birth.slice(0, 4) : "YYYY"}</span>
              </span>
            </span>
          </span>
        </div>
        <p className="-mt-4 text-center text-sm text-desk-muted">{ready ? `${SEASON_LABEL[season]}에 태어난 카드예요` : "생일을 넣으면 계절 색이 정해져요"}</p>

        <form className="flex flex-col gap-5 rounded-sm bg-paper px-6 py-8 text-ink shadow-paper" onSubmit={(e) => { e.preventDefault(); if (ready) void share(); }}>
          <label className="flex flex-col gap-2 text-sm font-semibold">
            <span>받는 사람 이름</span>
            <input className={field} value={name} maxLength={20} required onChange={(e) => setName(e.target.value)} placeholder="예: 하린" />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold">
            <span>생년월일</span>
            <input className={field} type="date" value={birth} min="1900-01-01" required onChange={(e) => setBirth(e.target.value)} />
          </label>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-semibold">말투</legend>
            <div className="grid grid-cols-2 gap-2">
              {([["casual", "반말 (친구)"], ["polite", "존댓말 (어른·동료)"]] as const).map(([v, label]) => (
                <label key={v} className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl border-2 text-[15px] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${tone === v ? "border-accent-ink bg-accent-ink font-semibold text-paper" : "border-line bg-paper"}`}>
                  <input type="radio" name="tone" value={v} checked={tone === v} onChange={() => setTone(v)} className="sr-only" />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="flex flex-col gap-2 text-sm font-semibold">
            <span>보내는 사람 <span className="font-normal text-muted">(선택)</span></span>
            <input className={field} value={from} maxLength={20} onChange={(e) => setFrom(e.target.value)} placeholder="예: 민수" />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold">
            <span>한마디 <span className="font-normal text-muted">(선택, 비우면 편지가 자동으로 들어가요)</span></span>
            <textarea className={`${field} min-h-28 py-3 leading-relaxed`} value={msg} maxLength={100} onChange={(e) => setMsg(e.target.value)} placeholder="직접 쓰고 싶은 말이 있다면" />
            <span className="self-end text-xs font-normal text-muted">{msg.length}/100</span>
          </label>

          <div className="flex flex-col gap-2.5 pt-2">
            <button type="submit" disabled={!ready} className="min-h-[54px] cursor-pointer rounded-full bg-ink text-base font-semibold text-paper disabled:cursor-not-allowed disabled:opacity-40">
              카카오톡 등으로 공유하기
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <button type="button" disabled={!ready} onClick={copy} className="min-h-[50px] cursor-pointer rounded-full border-2 border-line bg-paper text-[15px] font-medium disabled:cursor-not-allowed disabled:opacity-40">
                {copied ? "복사했어요" : "링크 복사"}
              </button>
              <a
                href={ready ? `/?${qs}` : undefined}
                aria-disabled={!ready}
                target="_blank"
                rel="noopener"
                className={`flex min-h-[50px] items-center justify-center rounded-full border-2 border-line bg-paper text-[15px] font-medium text-ink no-underline ${ready ? "" : "pointer-events-none opacity-40"}`}
              >
                미리 보기
              </a>
            </div>
            <p aria-live="polite" className="sr-only">{copied ? "링크를 복사했어요" : ""}</p>
          </div>
        </form>
      </div>
    </main>
  );
}
