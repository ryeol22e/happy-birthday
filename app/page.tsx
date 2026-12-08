import type { Metadata } from "next";
import { headers } from "next/headers";
import { connection } from "next/server";
import { Suspense } from "react";
import { CardView } from "@/components/Card";
import { Create } from "@/components/Create";
import { type CardInput, parseCardInput, todayKST } from "@/lib/birthday";
import { buildCard } from "@/lib/card";
import { describe } from "@/lib/copy";

const pad = (n: number) => String(n).padStart(2, "0");
const birthStr = ({ y, m, d }: CardInput["birth"]) => `${y}-${pad(m)}-${pad(d)}`;

async function readInput(searchParams: PageProps<"/">["searchParams"]) {
  const sp = await searchParams;
  await connection(); // reading the clock below must happen per request
  const today = todayKST(new Date());
  return { sp, today, input: parseCardInput(sp, today.y) };
}

export async function generateMetadata({ searchParams }: PageProps<"/">): Promise<Metadata> {
  const { input } = await readInput(searchParams);
  if (!input) return {};
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const polite = input.tone === "polite";
  const title = polite ? `${input.name}님, 생일 축하해요` : `${input.name}, 생일 축하해!`;
  const description = describe(input);
  const og = `/og?${new URLSearchParams({ name: input.name, birth: birthStr(input.birth), tone: input.tone })}`;
  return {
    metadataBase: new URL(`${proto}://${host}`),
    title,
    description,
    openGraph: { type: "website", title, description, images: [{ url: og, width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [og] },
  };
}

async function Content({ searchParams }: Readonly<{ searchParams: PageProps<"/">["searchParams"] }>) {
  const { sp, today, input } = await readInput(searchParams);
  if (!input) return <Create initialName={typeof sp.name === "string" ? sp.name.slice(0, 20) : ""} />;
  return <CardView card={buildCard(input, today, typeof sp.photo === "string" ? sp.photo : undefined)} />;
}

export default function Page({ searchParams }: Readonly<PageProps<"/">>) {
  return (
    <Suspense fallback={<div className="min-h-svh" />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}
