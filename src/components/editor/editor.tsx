"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ACCENTS,
  TEMPLATE_IDS,
  emptyInput,
  portfolioInputSchema,
  sampleContent,
  type Activity,
  type PortfolioContent,
  type PortfolioInput,
  type Project,
} from "@/lib/portfolio";
import { PortfolioView, TEMPLATES } from "@/templates";
import { Badge, Button, ButtonLink, Field, Input, Logo, Textarea, cx } from "../ui";
import { ChipInput, ItemCard, move } from "./fields";

const DRAFT_KEY = "polioo:draft";

type Props = {
  user: { username: string; name: string } | null;
  initial: { id: string; slug: string; input: PortfolioInput } | null;
  sample: boolean;
};

const TABS = [
  { id: "basic", label: "기본 정보", prefixes: ["title", "content.name", "content.headline", "content.about"] },
  { id: "skills", label: "기술", prefixes: ["content.skills"] },
  { id: "projects", label: "프로젝트", prefixes: ["content.projects"] },
  { id: "activities", label: "활동", prefixes: ["content.activities"] },
  { id: "contact", label: "연락처", prefixes: ["content.contact"] },
  { id: "design", label: "디자인", prefixes: ["templateId", "accent"] },
] as const;
type TabId = (typeof TABS)[number]["id"];

const emptyProject = (): Project => ({ title: "", period: "", role: "", description: "", tags: [], link: "" });
const emptyActivity = (): Activity => ({ title: "", period: "", description: "" });

function errorsOf(input: PortfolioInput): Record<string, string> {
  const r = portfolioInputSchema.safeParse(input);
  if (r.success) return {};
  const out: Record<string, string> = {};
  for (const i of r.error.issues) out[i.path.join(".")] ??= i.message;
  return out;
}

/**
 * 브라우저에 남긴 초안을 읽는다. 작성 중인 초안은 아직 검증을 통과하지 못할 수 있으므로(빈 이름 등)
 * 엄격한 스키마 대신 모양만 맞춰 받는다.
 */
function readDraft(): PortfolioInput | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (!d || typeof d !== "object") return null;
    const str = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback);
    const strs = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
    const objs = (v: unknown) => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : []);
    const base = emptyInput();
    const c = d.content ?? {};
    return {
      title: str(d.title, base.title),
      templateId: (TEMPLATE_IDS as readonly string[]).includes(d.templateId) ? d.templateId : base.templateId,
      accent: (ACCENTS as readonly string[]).includes(d.accent) ? d.accent : base.accent,
      published: false,
      content: {
        name: str(c.name),
        headline: str(c.headline),
        about: str(c.about),
        skills: strs(c.skills),
        projects: objs(c.projects).map((p) => ({
          title: str(p.title),
          period: str(p.period),
          role: str(p.role),
          description: str(p.description),
          tags: strs(p.tags),
          link: str(p.link),
        })),
        activities: objs(c.activities).map((a) => ({
          title: str(a.title),
          period: str(a.period),
          description: str(a.description),
        })),
        contact: { email: str(c.contact?.email), github: str(c.contact?.github), blog: str(c.contact?.blog) },
      },
    };
  } catch {
    localStorage.removeItem(DRAFT_KEY);
    return null;
  }
}

/** 처음 상태. 편집기는 브라우저에서만 그리므로(ssr: false) 여기서 localStorage를 읽어도 된다. */
function boot(initial: Props["initial"], sample: boolean): { input: PortfolioInput; restored: boolean } {
  if (initial) return { input: initial.input, restored: false };
  if (sample) return { input: { ...emptyInput(), content: structuredClone(sampleContent) }, restored: false };
  const draft = readDraft();
  return draft ? { input: draft, restored: true } : { input: emptyInput(), restored: false };
}

export function Editor({ user, initial, sample }: Props) {
  const router = useRouter();
  const [start] = useState(() => boot(initial, sample));
  const [id, setId] = useState(initial?.id ?? null);
  const [slug, setSlug] = useState(initial?.slug ?? null);
  const [input, setInput] = useState<PortfolioInput>(start.input);
  const [savedJson, setSavedJson] = useState(() => (initial ? JSON.stringify(initial.input) : ""));
  const [tab, setTab] = useState<TabId>("basic");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [mobilePane, setMobilePane] = useState<"edit" | "preview">("edit");
  const [showErrors, setShowErrors] = useState(false);
  const [status, setStatus] = useState<{ tone: "info" | "error" | "ok"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [restored, setRestored] = useState(start.restored);

  // 아직 서버에 없는 포트폴리오는 쓰는 대로 브라우저에 저장한다.
  // 예시로 연 편집기는 직접 고치기 전까지 저장하지 않아, 써 두던 초안을 예시가 덮어쓰지 않게 한다.
  useEffect(() => {
    if (id || (sample && input === start.input)) return;
    const t = setTimeout(() => localStorage.setItem(DRAFT_KEY, JSON.stringify(input)), 400);
    return () => clearTimeout(t);
  }, [id, input, sample, start.input]);

  const dirty = JSON.stringify(input) !== savedJson;
  const errors = useMemo(() => errorsOf(input), [input]);
  const visibleErrors = showErrors ? errors : {};
  const tabHasError = (t: (typeof TABS)[number]) =>
    showErrors && Object.keys(errors).some((k) => t.prefixes.some((p) => k === p || k.startsWith(`${p}.`)));

  useEffect(() => {
    if (!dirty || !user) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty, user]);

  const setContent = useCallback(
    (patch: Partial<PortfolioContent>) => setInput((p) => ({ ...p, content: { ...p.content, ...patch } })),
    [],
  );

  const save = useCallback(
    async (override?: Partial<PortfolioInput>) => {
      const next = { ...input, ...override };
      if (!user) {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
        router.push("/signup?next=/editor");
        return;
      }
      const errs = errorsOf(next);
      if (Object.keys(errs).length) {
        setShowErrors(true);
        const first = TABS.find((t) =>
          Object.keys(errs).some((k) => t.prefixes.some((p) => k === p || k.startsWith(`${p}.`))),
        );
        if (first) setTab(first.id);
        setMobilePane("edit");
        setStatus({ tone: "error", text: "빨간 칸을 확인해 주세요." });
        return;
      }
      setSaving(true);
      setStatus(null);
      try {
        const res = await fetch(id ? `/api/portfolios/${id}` : "/api/portfolios", {
          method: id ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(next),
        });
        const body = await res.json().catch(() => ({}));
        if (res.status === 401) {
          router.push("/login?next=/editor");
          return;
        }
        if (!res.ok) {
          setStatus({ tone: "error", text: body.error ?? "저장하지 못했습니다." });
          return;
        }
        setInput(next);
        setSavedJson(JSON.stringify(next));
        if (!id) {
          localStorage.removeItem(DRAFT_KEY);
          setId(body.portfolio.id);
          setSlug(body.portfolio.slug);
          router.replace(`/editor?id=${body.portfolio.id}`, { scroll: false });
        }
        setStatus({ tone: "ok", text: next.published ? "발행했습니다." : "저장했습니다." });
      } catch {
        setStatus({ tone: "error", text: "서버에 연결하지 못했습니다." });
      } finally {
        setSaving(false);
      }
    },
    [id, input, router, user],
  );

  // Ctrl/Cmd + S 로 저장
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [save]);

  const c = input.content;
  const publicUrl = slug ? `/p/${slug}` : null;

  return (
    <div className="flex h-dvh flex-col bg-zinc-100">
      {/* 상단 막대 */}
      <header className="flex h-16 shrink-0 items-center gap-3 border-b border-zinc-200 bg-white px-4">
        <Logo className="max-sm:hidden" />
        <span className="hidden h-5 w-px bg-zinc-200 sm:block" />
        <input
          aria-label="포트폴리오 이름"
          value={input.title}
          onChange={(e) => setInput((p) => ({ ...p, title: e.target.value }))}
          className={cx(
            "h-9 w-full min-w-0 flex-1 rounded-lg px-2 text-[15px] font-semibold hover:bg-zinc-100 focus:bg-zinc-100 focus:outline-none sm:w-56 sm:flex-none",
            visibleErrors.title && "ring-2 ring-rose-400",
          )}
        />
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {status ? (
            <span
              role="status"
              className={cx(
                "hidden text-[13px] md:inline",
                status.tone === "error" ? "text-rose-600" : status.tone === "ok" ? "text-emerald-600" : "text-zinc-500",
              )}
            >
              {status.text}
            </span>
          ) : (
            <span className="hidden text-[13px] text-zinc-400 md:inline">
              {!user ? "이 브라우저에 자동 저장 중" : dirty ? "저장하지 않은 변경이 있어요" : id ? "모두 저장됨" : ""}
            </span>
          )}
          {user && (
            <ButtonLink href="/dashboard" variant="ghost" size="sm" className="max-sm:hidden">
              목록
            </ButtonLink>
          )}
          {input.published && publicUrl && (
            <ButtonLink href={publicUrl} target="_blank" variant="secondary" size="sm" aria-label="공개 페이지 열기">
              <span className="max-sm:hidden">공개 페이지 </span>↗
            </ButtonLink>
          )}
          <Button variant="secondary" size="sm" onClick={() => save()} disabled={saving}>
            {user ? "저장" : "가입하고 저장"}
          </Button>
          {user && (
            <Button size="sm" onClick={() => save({ published: !input.published })} disabled={saving}>
              {input.published ? "비공개로" : "발행하기"}
            </Button>
          )}
        </div>
      </header>

      {restored && !user && (
        <div className="flex items-center justify-between gap-3 bg-brand-50 px-4 py-2 text-[13px] text-brand-700">
          <span>이 브라우저에 남아 있던 초안을 불러왔어요.</span>
          <button
            type="button"
            className="font-semibold underline-offset-2 hover:underline"
            onClick={() => {
              localStorage.removeItem(DRAFT_KEY);
              setInput(emptyInput());
              setRestored(false);
            }}
          >
            처음부터 쓰기
          </button>
        </div>
      )}

      {/* 좁은 화면에서는 편집과 미리보기를 번갈아 본다 */}
      <div className="flex shrink-0 gap-1 border-b border-zinc-200 bg-white p-1.5 lg:hidden">
        {(["edit", "preview"] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setMobilePane(p)}
            className={cx(
              "h-9 flex-1 rounded-lg text-sm font-semibold",
              mobilePane === p ? "bg-zinc-900 text-white" : "text-zinc-500 hover:bg-zinc-100",
            )}
          >
            {p === "edit" ? "편집" : "미리보기"}
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1">
        {/* 편집 패널 */}
        <section
          className={cx(
            "flex min-h-0 w-full flex-col border-r border-zinc-200 bg-zinc-50 lg:flex lg:w-[30rem] lg:shrink-0",
            mobilePane === "edit" ? "flex" : "hidden",
          )}
        >
          <nav
            className="flex shrink-0 gap-1 overflow-x-auto border-b border-zinc-200 bg-white px-3 py-2"
            aria-label="편집 항목"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                aria-current={tab === t.id ? "page" : undefined}
                className={cx(
                  "relative h-9 shrink-0 rounded-lg px-3 text-sm font-semibold whitespace-nowrap",
                  tab === t.id ? "bg-zinc-900 text-white" : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900",
                )}
              >
                {t.label}
                {tabHasError(t) && (
                  <span className="absolute top-1.5 right-1 size-1.5 rounded-full bg-rose-500" aria-label="오류 있음" />
                )}
              </button>
            ))}
          </nav>

          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-5 pb-16">
            {tab === "basic" && (
              <>
                <Field label="이름" htmlFor="name" error={visibleErrors["content.name"]}>
                  <Input
                    id="name"
                    value={c.name}
                    onChange={(e) => setContent({ name: e.target.value })}
                    placeholder="홍길동"
                    invalid={!!visibleErrors["content.name"]}
                  />
                </Field>
                <Field label="한 줄 소개" htmlFor="headline" hint="어떤 사람인지 한 문장으로 적어 주세요.">
                  <Input
                    id="headline"
                    value={c.headline}
                    onChange={(e) => setContent({ headline: e.target.value })}
                    placeholder="데이터로 문제를 푸는 백엔드 개발자"
                    maxLength={80}
                  />
                </Field>
                <Field label="자기소개" htmlFor="about" hint={`${c.about.length} / 800자 · 빈 줄로 문단을 나눕니다.`}>
                  <Textarea
                    id="about"
                    value={c.about}
                    onChange={(e) => setContent({ about: e.target.value })}
                    rows={8}
                    maxLength={800}
                  />
                </Field>
                {!c.name && !c.about && (
                  <Button variant="secondary" onClick={() => setContent(structuredClone(sampleContent))}>
                    예시로 채워 보기
                  </Button>
                )}
              </>
            )}

            {tab === "skills" && (
              <Field label="기술 스택" htmlFor="skills" hint="Enter나 쉼표로 넣습니다. 최대 20개">
                <ChipInput
                  id="skills"
                  value={c.skills}
                  onChange={(skills) => setContent({ skills })}
                  max={20}
                  placeholder="예: React"
                />
              </Field>
            )}

            {tab === "projects" && (
              <>
                {c.projects.map((p, i) => {
                  const err = (k: string) => visibleErrors[`content.projects.${i}.${k}`];
                  const set = (patch: Partial<Project>) =>
                    setContent({ projects: c.projects.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
                  return (
                    <ItemCard
                      key={i}
                      index={i}
                      count={c.projects.length}
                      label="프로젝트"
                      invalid={Object.keys(visibleErrors).some((k) => k.startsWith(`content.projects.${i}.`))}
                      onMove={(to) => setContent({ projects: move(c.projects, i, to) })}
                      onRemove={() => setContent({ projects: c.projects.filter((_, j) => j !== i) })}
                    >
                      <Field label="이름" htmlFor={`p${i}-title`} error={err("title")}>
                        <Input
                          id={`p${i}-title`}
                          value={p.title}
                          onChange={(e) => set({ title: e.target.value })}
                          invalid={!!err("title")}
                        />
                      </Field>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="기간" htmlFor={`p${i}-period`}>
                          <Input
                            id={`p${i}-period`}
                            value={p.period}
                            onChange={(e) => set({ period: e.target.value })}
                            placeholder="2025.03 – 2025.06"
                          />
                        </Field>
                        <Field label="역할" htmlFor={`p${i}-role`}>
                          <Input
                            id={`p${i}-role`}
                            value={p.role}
                            onChange={(e) => set({ role: e.target.value })}
                            placeholder="백엔드 · 4인 팀"
                          />
                        </Field>
                      </div>
                      <Field
                        label="설명"
                        htmlFor={`p${i}-desc`}
                        hint="무엇을 만들었고, 내가 무엇을 했는지 적어 주세요."
                      >
                        <Textarea
                          id={`p${i}-desc`}
                          value={p.description}
                          onChange={(e) => set({ description: e.target.value })}
                          rows={4}
                          maxLength={600}
                        />
                      </Field>
                      <Field label="사용 기술" htmlFor={`p${i}-tags`}>
                        <ChipInput
                          id={`p${i}-tags`}
                          value={p.tags}
                          onChange={(tags) => set({ tags })}
                          max={8}
                          placeholder="Enter로 추가"
                        />
                      </Field>
                      <Field label="링크" htmlFor={`p${i}-link`} error={err("link")}>
                        <Input
                          id={`p${i}-link`}
                          value={p.link}
                          onChange={(e) => set({ link: e.target.value })}
                          placeholder="https://"
                          invalid={!!err("link")}
                        />
                      </Field>
                    </ItemCard>
                  );
                })}
                <Button
                  variant="secondary"
                  className="w-full"
                  disabled={c.projects.length >= 8}
                  onClick={() => setContent({ projects: [...c.projects, emptyProject()] })}
                >
                  + 프로젝트 추가
                </Button>
              </>
            )}

            {tab === "activities" && (
              <>
                {c.activities.map((a, i) => {
                  const err = (k: string) => visibleErrors[`content.activities.${i}.${k}`];
                  const set = (patch: Partial<Activity>) =>
                    setContent({ activities: c.activities.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
                  return (
                    <ItemCard
                      key={i}
                      index={i}
                      count={c.activities.length}
                      label="활동"
                      invalid={!!err("title")}
                      onMove={(to) => setContent({ activities: move(c.activities, i, to) })}
                      onRemove={() => setContent({ activities: c.activities.filter((_, j) => j !== i) })}
                    >
                      <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
                        <Field label="이름" htmlFor={`a${i}-title`} error={err("title")}>
                          <Input
                            id={`a${i}-title`}
                            value={a.title}
                            onChange={(e) => set({ title: e.target.value })}
                            placeholder="수상, 동아리, 대외활동"
                            invalid={!!err("title")}
                          />
                        </Field>
                        <Field label="기간" htmlFor={`a${i}-period`}>
                          <Input
                            id={`a${i}-period`}
                            value={a.period}
                            onChange={(e) => set({ period: e.target.value })}
                            placeholder="2025.05"
                          />
                        </Field>
                      </div>
                      <Field label="한 줄 설명" htmlFor={`a${i}-desc`}>
                        <Input
                          id={`a${i}-desc`}
                          value={a.description}
                          onChange={(e) => set({ description: e.target.value })}
                          maxLength={300}
                        />
                      </Field>
                    </ItemCard>
                  );
                })}
                <Button
                  variant="secondary"
                  className="w-full"
                  disabled={c.activities.length >= 8}
                  onClick={() => setContent({ activities: [...c.activities, emptyActivity()] })}
                >
                  + 활동 추가
                </Button>
              </>
            )}

            {tab === "contact" && (
              <>
                <Field label="이메일" htmlFor="email" error={visibleErrors["content.contact.email"]}>
                  <Input
                    id="email"
                    type="email"
                    value={c.contact.email}
                    onChange={(e) => setContent({ contact: { ...c.contact, email: e.target.value } })}
                    invalid={!!visibleErrors["content.contact.email"]}
                  />
                </Field>
                <Field label="GitHub" htmlFor="github" error={visibleErrors["content.contact.github"]}>
                  <Input
                    id="github"
                    value={c.contact.github}
                    onChange={(e) => setContent({ contact: { ...c.contact, github: e.target.value } })}
                    placeholder="https://github.com/아이디"
                    invalid={!!visibleErrors["content.contact.github"]}
                  />
                </Field>
                <Field label="블로그 · 웹사이트" htmlFor="blog" error={visibleErrors["content.contact.blog"]}>
                  <Input
                    id="blog"
                    value={c.contact.blog}
                    onChange={(e) => setContent({ contact: { ...c.contact, blog: e.target.value } })}
                    placeholder="https://"
                    invalid={!!visibleErrors["content.contact.blog"]}
                  />
                </Field>
              </>
            )}

            {tab === "design" && (
              <>
                <fieldset className="space-y-2">
                  <legend className="mb-1.5 text-[13px] font-semibold text-zinc-700">템플릿</legend>
                  {TEMPLATES.map((t) => (
                    <label
                      key={t.id}
                      className={cx(
                        "flex cursor-pointer items-center justify-between rounded-xl bg-white px-4 py-3 ring-1",
                        input.templateId === t.id ? "ring-2 ring-zinc-900" : "ring-zinc-200 hover:ring-zinc-300",
                      )}
                    >
                      <span>
                        <span className="block font-semibold">{t.name}</span>
                        <span className="text-sm text-zinc-500">{t.description}</span>
                      </span>
                      <input
                        type="radio"
                        name="template"
                        className="accent-zinc-900"
                        checked={input.templateId === t.id}
                        onChange={() => setInput((p) => ({ ...p, templateId: t.id }))}
                      />
                    </label>
                  ))}
                </fieldset>
                <fieldset>
                  <legend className="mb-3 text-[13px] font-semibold text-zinc-700">강조색</legend>
                  <div className="flex gap-3">
                    {ACCENTS.map((a) => (
                      <button
                        key={a}
                        type="button"
                        aria-label={`강조색 ${a}`}
                        aria-pressed={input.accent === a}
                        onClick={() => setInput((p) => ({ ...p, accent: a }))}
                        className={cx(
                          "size-9 rounded-full ring-offset-2",
                          input.accent === a && "ring-2 ring-zinc-900",
                        )}
                        style={{ background: a }}
                      />
                    ))}
                  </div>
                </fieldset>
                {user && publicUrl && (
                  <div className="space-y-2 rounded-2xl bg-white p-4 ring-1 ring-zinc-200">
                    <div className="flex items-center gap-2">
                      <p className="text-[13px] font-semibold text-zinc-700">공개 주소</p>
                      {input.published ? <Badge tone="green">발행됨</Badge> : <Badge>비공개</Badge>}
                    </div>
                    <p className="text-sm break-all text-zinc-600">
                      {typeof window !== "undefined" ? window.location.origin : ""}
                      {publicUrl}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* 미리보기 */}
        <section
          className={cx("min-h-0 flex-1 flex-col lg:flex", mobilePane === "preview" ? "flex" : "hidden")}
          aria-label="미리보기"
        >
          <div className="hidden shrink-0 items-center justify-center gap-1 py-3 lg:flex">
            {(["desktop", "mobile"] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDevice(d)}
                aria-pressed={device === d}
                className={cx(
                  "h-8 rounded-lg px-3 text-[13px] font-semibold",
                  device === d ? "bg-white text-zinc-900 shadow-card" : "text-zinc-500 hover:text-zinc-900",
                )}
              >
                {d === "desktop" ? "데스크톱" : "모바일"}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8 lg:px-8">
            <div
              className={cx(
                "mx-auto overflow-hidden rounded-2xl bg-white shadow-float ring-1 ring-zinc-200 transition-[max-width] duration-300",
                device === "mobile" ? "max-w-[390px]" : "max-w-5xl",
              )}
            >
              <PortfolioView content={c} accent={input.accent} templateId={input.templateId} />
            </div>
          </div>
        </section>
      </div>

      {!user && (
        <p className="shrink-0 border-t border-zinc-200 bg-white px-4 py-2 text-center text-[13px] text-zinc-500">
          지금은 이 브라우저에만 저장됩니다. 주소로 공유하려면{" "}
          <Link href="/signup?next=/editor" className="font-semibold text-zinc-900 underline-offset-2 hover:underline">
            가입
          </Link>
          해 주세요.
        </p>
      )}
    </div>
  );
}
