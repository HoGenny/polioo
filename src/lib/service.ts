/**
 * API의 실제 동작. Next.js에 의존하지 않고 저장소만 받아서, 라우트 핸들러와 테스트가 함께 쓴다.
 * 모든 함수는 HTTP 상태 코드와 응답 본문을 돌려준다.
 */
import type { z } from "zod";
import { hashPassword, loginSchema, signupSchema, verifyPassword } from "./auth";
import { portfolioInputSchema, type Portfolio } from "./portfolio";
import { DuplicateError, type Store, type User } from "./store/types";

export type Result<T = unknown> = { status: number; body: T };

type FieldErrors = Record<string, string>;
export type ErrorBody = { error: string; fields?: FieldErrors };

const fail = (status: number, error: string, fields?: FieldErrors): Result<ErrorBody> => ({
  status,
  body: fields ? { error, fields } : { error },
});

/** zod 오류를 "content.projects.0.title" 같은 경로별 첫 메시지로 바꾼다. */
export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    out[key] ??= issue.message;
  }
  return out;
}

const publicUser = (u: User) => ({ id: u.id, username: u.username, name: u.name });

// 로그인 실패 때 아이디가 있는지 없는지 응답 시간으로 드러나지 않게, 없는 아이디도 해시를 한 번 비교한다.
let dummyHash: Promise<string> | undefined;
const getDummyHash = () => (dummyHash ??= hashPassword("polioo-dummy-password"));

export async function signup(store: Store, raw: unknown) {
  const parsed = signupSchema.safeParse(raw);
  if (!parsed.success) return fail(400, "입력을 확인해 주세요.", fieldErrors(parsed.error));
  const { username, name, password } = parsed.data;
  try {
    const user = await store.createUser({ username, name, passwordHash: await hashPassword(password) });
    return { status: 201, body: { user: publicUser(user) } };
  } catch (e) {
    if (e instanceof DuplicateError)
      return fail(409, "이미 사용 중인 아이디입니다.", { username: "이미 사용 중인 아이디입니다." });
    throw e;
  }
}

export async function login(store: Store, raw: unknown) {
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) return fail(400, "입력을 확인해 주세요.", fieldErrors(parsed.error));
  const user = await store.findUserByUsername(parsed.data.username);
  const ok = await verifyPassword(parsed.data.password, user?.passwordHash ?? (await getDummyHash()));
  if (!user || !ok) return fail(401, "아이디 또는 비밀번호가 맞지 않습니다.");
  return { status: 200, body: { user: publicUser(user) } };
}

export async function listMine(store: Store, userId: string) {
  return { status: 200, body: { portfolios: await store.listPortfolios(userId) } };
}

/** 첫 포트폴리오는 아이디 그대로, 다음부터는 아이디-2, 아이디-3 … 주소를 쓴다. */
async function nextSlug(store: Store, username: string) {
  if (!(await store.slugExists(username))) return username;
  for (let n = 2; n < 1000; n++) {
    const slug = `${username}-${n}`;
    if (!(await store.slugExists(slug))) return slug;
  }
  throw new Error("주소를 만들 수 없습니다.");
}

export async function createPortfolio(store: Store, user: { id: string; username: string }, raw: unknown) {
  const parsed = portfolioInputSchema.safeParse(raw);
  if (!parsed.success) return fail(400, "입력을 확인해 주세요.", fieldErrors(parsed.error));
  // 동시에 두 번 저장하면 같은 주소를 고를 수 있으므로, 고유 인덱스 충돌이 나면 한 번 더 시도한다.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const portfolio = await store.createPortfolio(user.id, await nextSlug(store, user.username), parsed.data);
      return { status: 201, body: { portfolio } };
    } catch (e) {
      if (!(e instanceof DuplicateError)) throw e;
    }
  }
  return fail(409, "잠시 후 다시 저장해 주세요.");
}

async function owned(store: Store, userId: string, id: string): Promise<Portfolio | Result<ErrorBody>> {
  const p = await store.getPortfolio(id);
  // 남의 포트폴리오도 "없음"으로 답해, 어떤 ID가 있는지 알 수 없게 한다.
  if (!p || p.ownerId !== userId) return fail(404, "포트폴리오를 찾을 수 없습니다.");
  return p;
}

const isResult = (v: Portfolio | Result<ErrorBody>): v is Result<ErrorBody> => "status" in v;

export async function getMine(store: Store, userId: string, id: string) {
  const p = await owned(store, userId, id);
  return isResult(p) ? p : { status: 200, body: { portfolio: p } };
}

export async function updatePortfolio(store: Store, userId: string, id: string, raw: unknown) {
  const p = await owned(store, userId, id);
  if (isResult(p)) return p;
  const parsed = portfolioInputSchema.safeParse(raw);
  if (!parsed.success) return fail(400, "입력을 확인해 주세요.", fieldErrors(parsed.error));
  const portfolio = await store.updatePortfolio(id, parsed.data);
  return portfolio ? { status: 200, body: { portfolio } } : fail(404, "포트폴리오를 찾을 수 없습니다.");
}

export async function deletePortfolio(store: Store, userId: string, id: string) {
  const p = await owned(store, userId, id);
  if (isResult(p)) return p;
  await store.deletePortfolio(id);
  return { status: 204, body: null };
}

/** 공개 페이지용. 발행하지 않은 포트폴리오는 없는 것으로 본다. */
export async function getPublished(store: Store, slug: string) {
  const p = await store.getPortfolioBySlug(slug);
  return p && p.published ? p : null;
}
