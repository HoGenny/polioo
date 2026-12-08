import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { PrintButton } from "@/components/print-button";
import { getPublished } from "@/lib/service";
import { getStore } from "@/lib/store";
import { PortfolioView } from "@/templates";

// 메타데이터와 본문이 같은 요청에서 한 번만 조회하도록 묶는다.
const load = cache(async (slug: string) => getPublished(await getStore(), slug));

export async function generateMetadata({ params }: PageProps<"/p/[slug]">): Promise<Metadata> {
  const p = await load((await params).slug);
  if (!p) return { title: "찾을 수 없는 페이지" };
  return { title: p.content.name, description: p.content.headline || undefined };
}

export default async function PublicPortfolio({ params }: PageProps<"/p/[slug]">) {
  const p = await load((await params).slug);
  if (!p) notFound();
  return (
    <main className="min-h-dvh bg-white">
      <PortfolioView content={p.content} accent={p.accent} templateId={p.templateId} />
      <div className="no-print fixed right-4 bottom-4 flex items-center gap-2 rounded-2xl bg-white/90 p-1.5 shadow-float ring-1 ring-zinc-200 backdrop-blur">
        <PrintButton />
        <Link href="/" className="px-3 text-[13px] font-semibold text-zinc-500 hover:text-zinc-900">
          Polioo로 만들기
        </Link>
      </div>
    </main>
  );
}
