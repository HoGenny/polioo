import "server-only";
import type { Result } from "./service";

/** 서비스 결과를 Response로 바꾼다. 204는 본문 없이 보낸다. */
export const toResponse = (r: Result) =>
  r.status === 204 ? new Response(null, { status: 204 }) : Response.json(r.body, { status: r.status });

/** JSON이 아닌 본문은 빈 객체로 넘겨 검증 단계에서 400을 내게 한다. */
export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

export const unauthorized = () => Response.json({ error: "로그인이 필요합니다." }, { status: 401 });
