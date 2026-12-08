/**
 * 포트폴리오 템플릿 3종. 훅을 쓰지 않는 순수 컴포넌트라서 편집기 미리보기(클라이언트)와
 * 공개 페이지(서버)가 같은 코드로 그린다. 너비는 화면이 아니라 감싼 상자 기준(@container)으로 반응한다.
 */
import type { CSSProperties, ReactNode } from "react";
import type { PortfolioContent, TemplateId } from "@/lib/portfolio";

export const TEMPLATES: { id: TemplateId; name: string; description: string }[] = [
  { id: "minimal", name: "미니멀", description: "여백이 넉넉한 한 단 구성" },
  { id: "bold", name: "볼드", description: "강조색 표지와 카드형 프로젝트" },
  { id: "editorial", name: "에디토리얼", description: "명조 제목과 두 단 구성" },
];

type Props = { content: PortfolioContent; accent: string; templateId: TemplateId };

export function PortfolioView({ content, accent, templateId }: Props) {
  const View = templateId === "bold" ? Bold : templateId === "editorial" ? Editorial : Minimal;
  return (
    <div className="@container" style={{ "--accent": accent } as CSSProperties}>
      <View content={content} />
    </div>
  );
}

/* ---------- 공통 조각 ---------- */

const hasText = (s: string) => s.trim().length > 0;
const displayName = (c: PortfolioContent) => (hasText(c.name) ? c.name : "이름");

function ContactLinks({ c, className }: { c: PortfolioContent; className?: string }) {
  const items = [
    c.contact.email && { label: c.contact.email, href: `mailto:${c.contact.email}` },
    c.contact.github && { label: "GitHub", href: c.contact.github },
    c.contact.blog && { label: "Blog", href: c.contact.blog },
  ].filter(Boolean) as { label: string; href: string }[];
  if (!items.length) return null;
  return (
    <ul className={className}>
      {items.map((i) => (
        <li key={i.href}>
          <a
            href={i.href}
            target={i.href.startsWith("mailto:") ? undefined : "_blank"}
            rel="noreferrer"
            className="hover:underline"
          >
            {i.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

function Paragraphs({ text, className }: { text: string; className?: string }) {
  return (
    <>
      {text
        .split(/\n+/)
        .filter(hasText)
        .map((p, i) => (
          <p key={i} className={className}>
            {p}
          </p>
        ))}
    </>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-zinc-400">{children}</p>;
}

const isEmpty = (c: PortfolioContent) =>
  !hasText(c.about) && !c.skills.length && !c.projects.length && !c.activities.length;

/* ---------- 미니멀 ---------- */

const MinimalH = ({ children }: { children: ReactNode }) => (
  <h2 className="mb-5 text-xs font-bold tracking-[0.18em] text-[var(--accent)] uppercase">{children}</h2>
);

function Minimal({ content: c }: { content: PortfolioContent }) {
  return (
    <article className="bg-white px-6 py-14 text-zinc-800 @2xl:px-16 @2xl:py-20">
      <div className="mx-auto max-w-2xl space-y-14">
        <header className="space-y-4">
          <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 @2xl:text-5xl">{displayName(c)}</h1>
          {hasText(c.headline) && <p className="text-lg text-zinc-600 @2xl:text-xl">{c.headline}</p>}
          <ContactLinks c={c} className="flex flex-wrap gap-x-5 gap-y-1 pt-1 text-sm text-zinc-500" />
        </header>

        {isEmpty(c) && <Empty>왼쪽에서 내용을 채우면 여기에 바로 보입니다.</Empty>}

        {hasText(c.about) && (
          <section>
            <MinimalH>About</MinimalH>
            <div className="space-y-3 leading-relaxed">
              <Paragraphs text={c.about} />
            </div>
          </section>
        )}

        {c.skills.length > 0 && (
          <section>
            <MinimalH>Skills</MinimalH>
            <ul className="flex flex-wrap gap-2">
              {c.skills.map((s) => (
                <li key={s} className="rounded-full border border-zinc-200 px-3 py-1 text-sm">
                  {s}
                </li>
              ))}
            </ul>
          </section>
        )}

        {c.projects.length > 0 && (
          <section>
            <MinimalH>Projects</MinimalH>
            <div className="divide-y divide-zinc-100">
              {c.projects.map((p, i) => (
                <div key={i} className="py-6 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="text-lg font-bold text-zinc-900">
                      {p.link ? (
                        <a href={p.link} target="_blank" rel="noreferrer" className="hover:text-[var(--accent)]">
                          {p.title || "프로젝트"} ↗
                        </a>
                      ) : (
                        p.title || "프로젝트"
                      )}
                    </h3>
                    {hasText(p.period) && <span className="text-sm text-zinc-400 tabular-nums">{p.period}</span>}
                  </div>
                  {hasText(p.role) && <p className="mt-1 text-sm font-medium text-zinc-500">{p.role}</p>}
                  {hasText(p.description) && <p className="mt-3 leading-relaxed">{p.description}</p>}
                  {p.tags.length > 0 && (
                    <p className="mt-3 text-sm text-[var(--accent)]">{p.tags.map((t) => `#${t}`).join("  ")}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {c.activities.length > 0 && (
          <section>
            <MinimalH>Activities</MinimalH>
            <ul className="space-y-4">
              {c.activities.map((a, i) => (
                <li key={i} className="grid gap-1 @lg:grid-cols-[8.5rem_1fr] @lg:gap-4">
                  <span className="text-sm text-zinc-400 tabular-nums">{a.period}</span>
                  <div>
                    <p className="font-semibold text-zinc-900">{a.title || "활동"}</p>
                    {hasText(a.description) && <p className="mt-0.5 text-sm text-zinc-600">{a.description}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}

/* ---------- 볼드 ---------- */

const BoldH = ({ children }: { children: ReactNode }) => (
  <h2 className="mb-6 flex items-center gap-3 text-2xl font-extrabold tracking-tight text-zinc-900">
    <span aria-hidden className="h-6 w-1.5 rounded-full bg-[var(--accent)]" />
    {children}
  </h2>
);

function Bold({ content: c }: { content: PortfolioContent }) {
  return (
    <article className="bg-zinc-50 text-zinc-800">
      <header className="relative overflow-hidden bg-zinc-950 px-6 pt-16 pb-14 text-white @2xl:px-16 @2xl:pt-24 @2xl:pb-20">
        <div
          aria-hidden
          className="absolute -top-32 -right-24 size-96 rounded-full opacity-60 blur-3xl"
          style={{ background: "var(--accent)" }}
        />
        <div className="relative mx-auto max-w-4xl space-y-5">
          <p className="text-sm font-semibold text-white/60">Portfolio</p>
          <h1 className="text-5xl font-black tracking-tight @2xl:text-7xl">{displayName(c)}</h1>
          {hasText(c.headline) && <p className="max-w-2xl text-lg text-white/80 @2xl:text-2xl">{c.headline}</p>}
          <ContactLinks
            c={c}
            className="flex flex-wrap gap-2 pt-3 text-sm [&_a]:inline-block [&_a]:rounded-full [&_a]:bg-white/10 [&_a]:px-4 [&_a]:py-1.5"
          />
        </div>
      </header>

      <div className="mx-auto max-w-4xl space-y-16 px-6 py-14 @2xl:px-16">
        {isEmpty(c) && <Empty>왼쪽에서 내용을 채우면 여기에 바로 보입니다.</Empty>}

        {(hasText(c.about) || c.skills.length > 0) && (
          <section className="grid gap-10 @2xl:grid-cols-[1.4fr_1fr]">
            {hasText(c.about) && (
              <div>
                <BoldH>About</BoldH>
                <div className="space-y-3 text-[17px] leading-relaxed">
                  <Paragraphs text={c.about} />
                </div>
              </div>
            )}
            {c.skills.length > 0 && (
              <div>
                <BoldH>Skills</BoldH>
                <ul className="flex flex-wrap gap-2">
                  {c.skills.map((s) => (
                    <li key={s} className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold shadow-card">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {c.projects.length > 0 && (
          <section>
            <BoldH>Projects</BoldH>
            <div className="grid gap-5 @2xl:grid-cols-2">
              {c.projects.map((p, i) => (
                <div key={i} className="flex flex-col rounded-2xl bg-white p-6 shadow-card">
                  <div className="mb-4 h-1 w-10 rounded-full bg-[var(--accent)]" />
                  <h3 className="text-xl font-extrabold text-zinc-900">{p.title || "프로젝트"}</h3>
                  <p className="mt-1 text-sm text-zinc-500">{[p.period, p.role].filter(hasText).join(" · ")}</p>
                  {hasText(p.description) && <p className="mt-4 flex-1 leading-relaxed">{p.description}</p>}
                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    {p.tags.map((t) => (
                      <span key={t} className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-semibold text-zinc-600">
                        {t}
                      </span>
                    ))}
                    {p.link && (
                      <a
                        href={p.link}
                        target="_blank"
                        rel="noreferrer"
                        className="ml-auto text-sm font-bold text-[var(--accent)]"
                      >
                        보러 가기 →
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {c.activities.length > 0 && (
          <section>
            <BoldH>Activities</BoldH>
            <ol className="relative space-y-6 border-l-2 border-zinc-200 pl-6">
              {c.activities.map((a, i) => (
                <li key={i} className="relative">
                  <span
                    aria-hidden
                    className="absolute top-1.5 -left-[31px] size-3 rounded-full border-2 border-white bg-[var(--accent)]"
                  />
                  <p className="text-sm text-zinc-500 tabular-nums">{a.period}</p>
                  <p className="font-bold text-zinc-900">{a.title || "활동"}</p>
                  {hasText(a.description) && <p className="mt-0.5 text-sm text-zinc-600">{a.description}</p>}
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </article>
  );
}

/* ---------- 에디토리얼 ---------- */

const EditorialH = ({ children }: { children: ReactNode }) => (
  <h2 className="mb-5 border-b border-zinc-900 pb-2 font-serif text-xl font-bold text-zinc-900">{children}</h2>
);

function Editorial({ content: c }: { content: PortfolioContent }) {
  return (
    <article className="bg-[#fbfaf7] px-6 py-14 text-zinc-800 @3xl:px-14 @3xl:py-16">
      <div className="mx-auto grid max-w-5xl gap-12 @3xl:grid-cols-[15rem_1fr] @3xl:gap-14">
        <aside className="space-y-8 @3xl:sticky @3xl:top-8 @3xl:self-start">
          <div className="space-y-3">
            <div aria-hidden className="h-1.5 w-12 bg-[var(--accent)]" />
            <h1 className="font-serif text-4xl leading-tight font-bold text-zinc-900">{displayName(c)}</h1>
            {hasText(c.headline) && <p className="leading-relaxed text-zinc-600">{c.headline}</p>}
          </div>
          <ContactLinks c={c} className="space-y-1 text-sm break-all text-zinc-600" />
          {c.skills.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-bold tracking-widest text-zinc-400 uppercase">Skills</p>
              <ul className="space-y-1 text-sm">
                {c.skills.map((s) => (
                  <li key={s}>— {s}</li>
                ))}
              </ul>
            </div>
          )}
        </aside>

        <div className="space-y-12">
          {isEmpty(c) && <Empty>왼쪽에서 내용을 채우면 여기에 바로 보입니다.</Empty>}
          {hasText(c.about) && (
            <section>
              <EditorialH>소개</EditorialH>
              {/* 첫 문단 첫 글자만 크게 (드롭캡) */}
              <div className="space-y-3 text-[17px] leading-[1.85] [&>p:first-child]:first-letter:float-left [&>p:first-child]:first-letter:mr-2 [&>p:first-child]:first-letter:font-serif [&>p:first-child]:first-letter:text-5xl [&>p:first-child]:first-letter:leading-[0.9] [&>p:first-child]:first-letter:text-[var(--accent)]">
                <Paragraphs text={c.about} />
              </div>
            </section>
          )}
          {c.projects.length > 0 && (
            <section>
              <EditorialH>프로젝트</EditorialH>
              <div className="space-y-8">
                {c.projects.map((p, i) => (
                  <div key={i}>
                    <p className="text-xs font-bold tracking-widest text-[var(--accent)] uppercase">
                      {String(i + 1).padStart(2, "0")} {p.period && `· ${p.period}`}
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-bold text-zinc-900">
                      {p.title || "프로젝트"}
                      {p.link && (
                        <a
                          href={p.link}
                          target="_blank"
                          rel="noreferrer"
                          className="ml-2 align-middle font-sans text-sm font-semibold text-zinc-400 hover:text-zinc-900"
                        >
                          링크 ↗
                        </a>
                      )}
                    </h3>
                    {hasText(p.role) && <p className="mt-1 text-sm text-zinc-500 italic">{p.role}</p>}
                    {hasText(p.description) && <p className="mt-3 leading-[1.85]">{p.description}</p>}
                    {p.tags.length > 0 && <p className="mt-2 text-sm text-zinc-500">{p.tags.join(" / ")}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}
          {c.activities.length > 0 && (
            <section>
              <EditorialH>활동</EditorialH>
              <ul className="space-y-3">
                {c.activities.map((a, i) => (
                  <li key={i} className="flex flex-wrap gap-x-3">
                    <span className="font-semibold text-zinc-900">{a.title || "활동"}</span>
                    <span className="text-sm text-zinc-400 tabular-nums">{a.period}</span>
                    {hasText(a.description) && <span className="w-full text-sm text-zinc-600">{a.description}</span>}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </article>
  );
}
