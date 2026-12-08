import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { AuthForm } from "@/components/auth-form";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "가입하기" };

export default async function SignupPage({ searchParams }: PageProps<"/signup">) {
  const { next } = await searchParams;
  const nextPath = typeof next === "string" ? next : undefined;
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <AuthShell title="가입하고 저장하기" description="작성 중이던 내용은 가입 뒤에도 그대로 이어집니다.">
      <AuthForm mode="signup" next={nextPath} />
    </AuthShell>
  );
}
