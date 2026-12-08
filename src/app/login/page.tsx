import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { AuthForm } from "@/components/auth-form";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "로그인" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  const nextPath = typeof next === "string" ? next : undefined;
  if (await getCurrentUser())
    redirect(nextPath?.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/dashboard");
  return (
    <AuthShell title="다시 오셨네요" description="로그인하고 저장한 포트폴리오를 이어서 편집하세요.">
      <AuthForm mode="login" next={nextPath} />
    </AuthShell>
  );
}
