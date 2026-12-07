import type { CardInput, Season, Tone } from "./birthday";

type T = Record<Tone, string>;
export const t = (tone: Tone, x: T) => x[tone];

/** Link-preview description; also the line above the envelope. */
export function describe({ tone, from }: Pick<CardInput, "tone" | "from">) {
  if (tone === "polite") return from ? `${from}님이 보낸 생일 카드가 도착했어요.` : "생일 카드가 도착했어요. 열어 보세요.";
  return from ? `${from}의 생일 카드가 도착했어. 열어 볼래?` : "생일 카드가 도착했어. 열어 볼래?";
}

/** Hero subtitle — one is picked per card per year. */
export const HERO_SUB: Record<Season, T[]> = {
  spring: [
    { casual: "창문 열어 두기 좋은 계절에 태어났네.\n올봄엔 산책할 여유가 좀 더 많았으면.", polite: "창문 열어 두기 좋은 계절에 태어나셨네요.\n올봄엔 산책할 여유가 좀 더 있으셨으면 해요." },
    { casual: "가볍게 나서기 좋은 봄날에 생일이 걸렸네.\n미뤄 둔 계획 하나쯤 오늘 꺼내 봐.", polite: "가볍게 나서기 좋은 봄날에 생일이 돌아왔네요.\n미뤄 둔 계획 하나쯤 오늘 꺼내 보세요." },
    { casual: "해가 부쩍 길어진 봄이야.\n바빴을 텐데 오늘은 좀 느긋하게 보내.", polite: "해가 부쩍 길어진 봄이에요.\n바쁘셨을 텐데 오늘은 느긋하게 보내세요." },
  ],
  summer: [
    { casual: "아이스 음료부터 찾게 되는 여름 생일이네.\n오늘은 더위 피해서 시원하게 보내.", polite: "시원한 음료부터 찾게 되는 여름 생일이네요.\n오늘은 더위 피해서 시원하게 보내세요." },
    { casual: "해가 늦게 져서 생일도 좀 길게 쓰는 계절.\n더위 핑계로 하고 싶은 거 하나쯤 챙겨.", polite: "해가 늦게 져서 생일도 조금 길게 누리는 계절이네요.\n더위 핑계로 좋아하는 일 하나쯤 챙기세요." },
    { casual: "낮엔 덥지만 저녁이 긴 계절이야.\n오늘은 좋아하는 거 먹고 에어컨 밑에서 쉬어.", polite: "낮엔 덥지만 저녁이 긴 계절이에요.\n오늘은 좋아하는 음식 드시고 시원하게 쉬세요." },
  ],
  autumn: [
    { casual: "긴팔 꺼내 입기 시작할 때 오는 생일이네.\n아침저녁 쌀쌀하니까 겉옷 챙겨.", polite: "긴팔 꺼내 입는 계절에 오는 생일이네요.\n아침저녁 쌀쌀하니 겉옷 꼭 챙기세요." },
    { casual: "하늘 높고 맑은 날 많은 계절이야.\n생일 핑계로 오늘은 좀 느슨해도 돼.", polite: "하늘 높고 맑은 날 많은 계절이에요.\n생일이니까 오늘은 좀 느슨하게 보내셔도 돼요." },
    { casual: "올해도 어느새 가을까지 왔네.\n오늘 하루는 좀 쉬어 가.", polite: "올해도 어느새 가을까지 왔네요.\n오늘 하루는 좀 쉬어 가세요." },
  ],
  winter: [
    { casual: "외투 주머니에 손 넣고 걷는 계절에 생일이네.\n오늘 저녁은 따끈한 거 먹어.", polite: "외투 주머니에 손 넣고 걷는 계절에 생일이네요.\n오늘 저녁은 따뜻한 걸로 든든하게 드세요." },
    { casual: "추운 날엔 케이크 촛불도 괜히 반갑더라.\n초 개수는 세지 말고 즐겁게 보내.", polite: "추운 날엔 케이크 촛불도 괜히 반갑더라고요.\n초 개수는 세지 마시고 즐겁게 보내세요." },
    { casual: "해가 짧아서 저녁이 빨리 오는 겨울이야.\n오늘은 가까운 사람들이랑 따뜻하게 보내.", polite: "해가 짧아서 저녁이 빨리 오는 겨울이에요.\n오늘은 가까운 분들과 따뜻하게 보내세요." },
  ],
};

/**
 * Letter body when the sender wrote no msg. Sits right under the "생일 축하해, {name}" heading,
 * so each says 축하 at most once. Plain, spoken Korean: no metaphors, no big claims about the reader.
 */
export const LETTERS: T[] = [
  { casual: "1년에 하루는 뭘 먹든 뭘 하든\n눈치 안 봐도 되는 날이잖아.\n평소에 망설이던 거 하나 해 봐.\n생일 축하해.", polite: "1년에 하루쯤은 뭘 드시든 뭘 하시든\n마음대로 하셔도 되는 날이잖아요.\n평소에 미뤄 둔 일 하나 해 보세요.\n생일 축하드려요." },
  { casual: "작년 생일 이후로도 바빴지?\n올해는 좀 덜 바쁘고\n웃을 일은 더 많았으면 좋겠어.\n생일 축하해.", polite: "작년 생일 이후로도 바쁘셨죠?\n올해는 조금 덜 바쁘시고\n웃을 일은 더 많으셨으면 해요.\n생일 축하드려요." },
  { casual: "대단한 일 아니어도 괜찮으니까\n길에서 좋아하는 노래가 들린다든가\n그런 작은 운이 자주 걸렸으면 좋겠어.\n생일 축하해.", polite: "대단한 일 아니어도 좋으니\n길에서 좋아하는 노래가 들린다든가\n그런 작은 운이 자주 따랐으면 해요.\n생일 축하드려요." },
  { casual: "생일도 몇 번 지나면 그냥 평일 같지.\n그래도 케이크 한 조각은 먹어야\n덜 억울하잖아. 꼭 챙겨 먹어.\n생일 축하해.", polite: "생일도 몇 번 지나면 평일 같아지죠.\n그래도 케이크 한 조각은 드셔야\n덜 아쉽잖아요. 꼭 챙겨 드세요.\n생일 축하드려요." },
  { casual: "평소엔 이런 말 잘 안 하지만\n오늘은 해야지. 생일 축하해.\n올해는 신경 쓰이는 일보다\n웃고 넘길 일이 더 많았으면.", polite: "평소엔 이런 말씀 잘 못 드리지만\n오늘은 해야죠. 생일 축하드려요.\n올해는 신경 쓰이는 일보다\n웃고 넘길 일이 더 많으셨으면 해요." },
];

/** Last item in the envelope. `{n}` = which birthday. Keep 3 pairs: the seeded pick index depends on the count. */
export const CAKE: { before: T; after: T }[] = [
  { before: { casual: "거창한 거 말고, 소원 하나 정했어?", polite: "거창한 것 말고, 소원 하나 정하셨어요?" }, after: { casual: "잘 껐네. 소원은 원래 비밀로 두는 거래", polite: "잘 끄셨어요. 소원은 비밀로 두는 거래요" } },
  { before: { casual: "{n}번째 생일 초야. 한 번에 꺼 봐", polite: "{n}번째 생일 초예요. 한 번에 꺼 보세요" }, after: { casual: "한 번에 껐네. 올해 출발이 좋다", polite: "한 번에 끄셨네요. 올해 출발이 좋아요" } },
  { before: { casual: "초는 미리 켜 뒀어. 이제 불어 볼래?", polite: "초는 미리 켜 뒀어요. 불어 보실래요?" }, after: { casual: "꺼졌다. 내가 준비한 건 여기까지야", polite: "꺼졌어요. 제가 준비한 건 여기까지예요" } },
];

export type Stat = { value: string; unit: string; label: string };
const fmt = (n: number) => n.toLocaleString("ko-KR");
function big(n: number) {
  if (n >= 1e8) return `약 ${fmt(Math.round(n / 1e8))}억`;
  if (n >= 1e4) return `약 ${fmt(Math.round(n / 1e4))}만`;
  return fmt(n);
}

type Ymd = { y: number; m: number; d: number };
export type StatCtx = { days: number; age: number; birth: Ymd; until: Ymd };

const key = ({ y, m, d }: Ymd) => y * 10000 + m * 100 + d;
/** How many times month/day fell after birth, up to and including `until` (Feb 29 only exists in leap years). */
function countDates({ birth, until }: StatCtx, m: number, d: number) {
  let n = 0;
  for (let y = birth.y; y <= until.y; y++) {
    const real = new Date(Date.UTC(y, m - 1, d)).getUTCDate() === d;
    const k = key({ y, m, d });
    if (real && k > key(birth) && k <= key(until)) n++;
  }
  return n;
}

/**
 * Calculated fun facts: exact counts, or estimates whose assumption is in the label.
 * `days` = days from birth to the celebrated birthday, `age` = that birthday's number. null = not shown.
 */
export const STATS: ((c: StatCtx) => Stat | null)[] = [
  ({ age }) => ({ value: `약 ${fmt(Math.round(age * 9.4))}억`, unit: "km", label: "태양 둘레를 따라 여행한 거리" }),
  ({ days }) => ({ value: big(days * 24 * 60 * 70), unit: "번", label: "심장이 뛴 횟수 (분당 70회 기준)" }),
  ({ days }) =>
    days / 3 >= 365.25
      ? { value: `약 ${fmt(Math.round(days / 3 / 365.25))}`, unit: "년", label: "꿈꾸며 보낸 시간 (하루 8시간 기준)" }
      : { value: `약 ${fmt(Math.round(days / 3))}`, unit: "일", label: "꿈꾸며 보낸 시간 (하루 8시간 기준)" },
  ({ days }) => ({ value: fmt(Math.floor(days / 29.530588853)), unit: "번", label: "그동안 떠오른 보름달" }),
  ({ days }) => ({ value: fmt(Math.floor(days / 7)), unit: "번", label: "지나온 주말" }),
  ({ age }) => ({ value: fmt(age * 4), unit: "번", label: "바뀌어 온 계절" }),
  ({ days }) => ({ value: fmt(days * 3), unit: "끼", label: "먹은 밥 (하루 세 끼 기준)" }),
  ({ age }) => ({ value: fmt((age * (age + 1)) / 2), unit: "개", label: "지금까지 불어 끈 생일 촛불" }),
  ({ days }) => ({ value: big(days * 86400), unit: "초", label: "살아온 시간" }),
  ({ days }) => ({ value: big(days * 24 * 60 * 16), unit: "번", label: "숨 쉰 횟수 (분당 16회 기준)" }),
  ({ days }) => {
    const cm = days / 30.44; // about 1 cm a month
    return cm >= 100
      ? { value: `약 ${(cm / 100).toFixed(1)}`, unit: "m", label: "자란 머리카락 (한 달 1cm 기준)" }
      : { value: `약 ${fmt(Math.round(cm))}`, unit: "cm", label: "자란 머리카락 (한 달 1cm 기준)" };
  },
  (c) => {
    const n = countDates(c, 12, 25);
    return n ? { value: fmt(n), unit: "번", label: "맞이한 크리스마스" } : null;
  },
  (c) => {
    const n = countDates(c, 2, 29);
    return n ? { value: fmt(n), unit: "번", label: "4년마다 오는 2월 29일" } : null;
  },
];
