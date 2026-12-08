import { Suspense } from "react";
import { getCurrentUser } from "@/lib/session";
import { ButtonLink, Logo } from "./ui";
import { LogoutButton } from "./logout-button";

export function SiteHeader() {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-zinc-200/70 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <nav className="flex items-center gap-1.5">
          <Suspense fallback={<span className="h-8 w-40" />}>
            <HeaderActions />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}

/** 로그인 여부에 따라 바뀌는 버튼. 요청마다 쿠키를 읽으므로 나머지 헤더와 따로 그린다. */
async function HeaderActions() {
  const user = await getCurrentUser();
  return (
    <>
      {user ? (
        <>
          <ButtonLink href="/dashboard" variant="ghost" size="sm">
            내 포트폴리오
          </ButtonLink>
          <LogoutButton />
          <ButtonLink href="/editor" size="sm">
            새로 만들기
          </ButtonLink>
        </>
      ) : (
        <>
          <ButtonLink href="/login" variant="ghost" size="sm">
            로그인
          </ButtonLink>
          <ButtonLink href="/editor" size="sm">
            바로 만들어 보기
          </ButtonLink>
        </>
      )}
    </>
  );
}
