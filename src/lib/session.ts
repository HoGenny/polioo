import "server-only";
import { cookies } from "next/headers";
import { SESSION_COOKIE, SESSION_DAYS, readSession, signSession } from "./auth";
import { getStore } from "./store";

export async function setSessionCookie(userId: string) {
  (await cookies()).set(SESSION_COOKIE, await signSession(userId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** 로그인한 사용자. 비밀번호 해시는 빼고 돌려준다. */
export async function getCurrentUser() {
  const userId = await readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!userId) return null;
  const user = await (await getStore()).findUserById(userId);
  if (!user) return null;
  return { id: user.id, username: user.username, name: user.name };
}

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;
