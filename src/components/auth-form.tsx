"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Field, Input } from "./ui";

type Mode = "login" | "signup";

/** 로그인 뒤 돌아갈 주소. 다른 사이트로 보내지 않도록 내부 경로만 받는다. */
const safeNext = (next: string | undefined) =>
  next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";

export function AuthForm({ mode, next }: { mode: Mode; next?: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError("");
    setFields({});
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error ?? "잠시 후 다시 시도해 주세요.");
        setFields(body.fields ?? {});
        return;
      }
      router.push(safeNext(next));
      router.refresh();
    } catch {
      setError("서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setPending(false);
    }
  }

  const isSignup = mode === "signup";
  const nextQuery = next ? `?next=${encodeURIComponent(next)}` : "";

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <Field
        label="아이디"
        htmlFor="username"
        error={fields.username}
        hint={isSignup ? "포트폴리오 주소가 됩니다. 영문 소문자, 숫자, 밑줄 4~20자" : undefined}
      >
        <Input
          id="username"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          required
          invalid={!!fields.username}
        />
      </Field>
      {isSignup && (
        <Field label="이름" htmlFor="name" error={fields.name}>
          <Input id="name" name="name" autoComplete="name" required invalid={!!fields.name} />
        </Field>
      )}
      <Field
        label="비밀번호"
        htmlFor="password"
        error={fields.password}
        hint={isSignup ? "영문과 숫자를 섞어 8자 이상" : undefined}
      >
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete={isSignup ? "new-password" : "current-password"}
          required
          invalid={!!fields.password}
        />
      </Field>

      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "잠시만요…" : isSignup ? "가입하고 계속하기" : "로그인"}
      </Button>

      <p className="text-center text-sm text-zinc-500">
        {isSignup ? "이미 계정이 있나요? " : "처음이신가요? "}
        <Link
          href={`/${isSignup ? "login" : "signup"}${nextQuery}`}
          className="font-semibold text-zinc-900 underline-offset-4 hover:underline"
        >
          {isSignup ? "로그인" : "가입하기"}
        </Link>
      </p>
    </form>
  );
}
