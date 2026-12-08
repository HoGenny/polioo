import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { DeleteButton, CopyLinkButton } from "@/components/dashboard-actions";
import { SiteHeader } from "@/components/site-header";
import { Badge, ButtonLink } from "@/components/ui";
import { getCurrentUser } from "@/lib/session";
import { getStore } from "@/lib/store";
import { PortfolioView, TEMPLATES } from "@/templates";

export const metadata: Metadata = { title: "내 포트폴리오" };

const dateFmt = new Intl.DateTimeFormat("ko-KR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Seoul",
});

export default function DashboardPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-12">
        <Suspense fallback={<DashboardSkeleton />}>
          <DashboardContent />
        </Suspense>
      </main>
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse" aria-busy>
      <div className="mb-10 space-y-2">
        <div className="h-4 w-24 rounded bg-zinc-200" />
        <div className="h-8 w-40 rounded bg-zinc-200" />
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-80 rounded-3xl bg-white ring-1 ring-zinc-200/60" />
        ))}
      </div>
    </div>
  );
}

async function DashboardContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");
  const portfolios = await (await getStore()).listPortfolios(user.id);

  return (
    <>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm text-zinc-500">{user.name}님의</p>
          <h1 className="text-3xl font-extrabold tracking-tight">포트폴리오</h1>
        </div>
        <ButtonLink href="/editor">새로 만들기</ButtonLink>
      </div>

      {portfolios.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-20 text-center">
          <p className="text-lg font-bold">아직 만든 포트폴리오가 없어요</p>
          <p className="mt-1 text-zinc-500">내용을 채우면 오른쪽에서 바로 페이지가 완성됩니다.</p>
          <ButtonLink href="/editor" className="mt-6">
            첫 포트폴리오 만들기
          </ButtonLink>
        </div>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {portfolios.map((p) => (
            <li
              key={p.id}
              className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-zinc-200/60"
            >
              <div className="relative h-48 overflow-hidden border-b border-zinc-100 bg-zinc-50">
                <div
                  className="pointer-events-none w-[300%] origin-top-left scale-[0.3333] select-none"
                  aria-hidden
                  inert
                >
                  <PortfolioView content={p.content} accent={p.accent} templateId={p.templateId} />
                </div>
                {/* 미리보기 안에도 링크가 있어 a 안에 a가 생기지 않도록 덮개 링크를 따로 둔다. */}
                <Link href={`/editor?id=${p.id}`} className="absolute inset-0">
                  <span className="sr-only">{p.title} 편집</span>
                </Link>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-bold">{p.title}</p>
                    <p className="text-[13px] text-zinc-500">
                      {TEMPLATES.find((t) => t.id === p.templateId)?.name} · {dateFmt.format(new Date(p.updatedAt))}
                    </p>
                  </div>
                  {p.published ? <Badge tone="green">발행됨</Badge> : <Badge>비공개</Badge>}
                </div>
                <p className="truncate text-sm text-zinc-500">/p/{p.slug}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  <ButtonLink href={`/editor?id=${p.id}`} size="sm">
                    편집
                  </ButtonLink>
                  {p.published && (
                    <>
                      <ButtonLink href={`/p/${p.slug}`} target="_blank" size="sm" variant="secondary">
                        보기 ↗
                      </ButtonLink>
                      <CopyLinkButton path={`/p/${p.slug}`} />
                    </>
                  )}
                  <DeleteButton id={p.id} title={p.title} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
