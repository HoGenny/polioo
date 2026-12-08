import { readJson, toResponse } from "@/lib/http";
import { login } from "@/lib/service";
import { setSessionCookie } from "@/lib/session";
import { getStore } from "@/lib/store";

export async function POST(request: Request) {
  const result = await login(await getStore(), await readJson(request));
  if (result.status === 200 && "user" in result.body) await setSessionCookie(result.body.user.id);
  return toResponse(result);
}
