import { SiteHeader } from "@/components/site-header";
import { ButtonLink } from "@/components/ui";
import { ACCENTS, sampleContent } from "@/lib/portfolio";
import { PortfolioView, TEMPLATES } from "@/templates";

/** 실제 템플릿을 작게 줄여 보여 주는 썸네일. 그림이 아니라 같은 컴포넌트를 그린다. */
function TemplateThumb({
  id,
  accent,
  className,
}: {
  id: (typeof TEMPLATES)[number]["id"];
  accent: string;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-200 ${className ?? ""}`}>
      <div className="pointer-events-none h-full w-[250%] origin-top-left scale-[0.4] select-none" aria-hidden inert>
        <PortfolioView content={sampleContent} accent={accent} templateId={id} />
      </div>
    </div>
  );
}

const steps = [
  {
    n: "01",
    title: "내용 채우기",
    body: "이름, 소개, 기술, 프로젝트, 활동을 칸에 맞춰 적습니다. 예시로 채워 보고 고쳐 써도 됩니다.",
  },
  {
    n: "02",
    title: "모습 고르기",
    body: "템플릿 세 가지와 강조색 여섯 가지 중에 고르면 오른쪽 미리보기가 바로 바뀝니다.",
  },
  {
    n: "03",
    title: "주소로 공유",
    body: "발행하면 /p/아이디 주소가 생깁니다. PDF로 저장해 이력서에 붙일 수도 있습니다.",
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* 첫 화면 */}
        <section className="relative isolate overflow-hidden">
          <div
            aria-hidden
            className="absolute inset-x-0 -top-40 -z-10 mx-auto h-[36rem] max-w-5xl rounded-full bg-gradient-to-tr from-brand-100 via-sky-100 to-emerald-50 opacity-70 blur-3xl"
          />
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pt-16 pb-20 lg:grid-cols-[1fr_1.05fr] lg:pt-24">
            <div className="space-y-7">
              <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-[13px] font-semibold text-brand-700 ring-1 ring-brand-100">
                <span className="size-1.5 rounded-full bg-brand-500" /> 로그인 없이 바로 시작
              </p>
              <h1 className="text-[2.6rem] leading-[1.15] font-extrabold tracking-tight text-zinc-900 sm:text-6xl">
                입력만 하면,
                <br />
                포트폴리오가 됩니다
              </h1>
              <p className="max-w-md text-lg leading-relaxed text-zinc-600">
                칸을 채우는 동안 옆에서 페이지가 완성됩니다. 마음에 들면 발행해서 주소 하나로 공유하세요.
              </p>
              <div className="flex flex-wrap gap-3">
                <ButtonLink href="/editor" size="lg">
                  지금 만들어 보기
                </ButtonLink>
                <ButtonLink href="/editor?sample=1" size="lg" variant="secondary">
                  예시로 둘러보기
                </ButtonLink>
              </div>
            </div>

            <div className="relative h-[26rem] sm:h-[30rem]" aria-label="템플릿 미리보기">
              <TemplateThumb
                id="editorial"
                accent={ACCENTS[2]}
                className="absolute top-10 left-0 h-72 w-[58%] -rotate-3 shadow-card sm:h-80"
              />
              <TemplateThumb
                id="bold"
                accent={ACCENTS[3]}
                className="absolute top-0 right-0 h-72 w-[58%] rotate-2 shadow-card sm:h-80"
              />
              <TemplateThumb
                id="minimal"
                accent={ACCENTS[0]}
                className="absolute right-[18%] bottom-0 h-72 w-[62%] shadow-float sm:h-80"
              />
            </div>
          </div>
        </section>

        {/* 사용 순서 */}
        <section className="border-y border-zinc-200 bg-white">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="space-y-3">
                <p className="text-sm font-bold text-brand-600 tabular-nums">{s.n}</p>
                <h2 className="text-xl font-bold">{s.title}</h2>
                <p className="leading-relaxed text-zinc-600">{s.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 템플릿 */}
        <section className="mx-auto max-w-6xl px-5 py-24">
          <div className="mb-10 max-w-xl space-y-3">
            <h2 className="text-3xl font-extrabold tracking-tight">세 가지 템플릿</h2>
            <p className="text-zinc-600">
              같은 내용도 템플릿에 따라 인상이 달라집니다. 편집 중에도 언제든 바꿀 수 있습니다.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {TEMPLATES.map((t, i) => (
              <div key={t.id} className="space-y-4">
                <TemplateThumb
                  id={t.id}
                  accent={[ACCENTS[0], ACCENTS[3], ACCENTS[2]][i]}
                  className="h-80 shadow-card"
                />
                <div>
                  <p className="font-bold">{t.name}</p>
                  <p className="text-sm text-zinc-500">{t.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 마지막 안내 */}
        <section className="px-5 pb-24">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 rounded-3xl bg-zinc-900 px-8 py-12 text-white sm:flex-row sm:items-center sm:justify-between sm:px-12">
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold">먼저 만들어 보고, 저장할 때 가입하세요</h2>
              <p className="text-white/70">작성 중인 내용은 이 브라우저에 자동으로 남습니다.</p>
            </div>
            <ButtonLink href="/editor" size="lg" variant="secondary">
              시작하기
            </ButtonLink>
          </div>
        </section>
      </main>
      <footer className="border-t border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-zinc-500 sm:flex-row sm:justify-between">
          <p>Polioo v2 · 2025년 4인 팀 프로젝트(v1)를 다시 설계했습니다.</p>
          <a href="https://github.com/HoGenny/polioo" className="hover:text-zinc-900">
            GitHub
          </a>
        </div>
      </footer>
    </>
  );
}
