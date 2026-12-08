import { readJson, toResponse } from "@/lib/http";
import { signup } from "@/lib/service";
import { setSessionCookie } from "@/lib/session";
import { getStore } from "@/lib/store";

export async function POST(request: Request) {
  const result = await signup(await getStore(), await readJson(request));
  if (result.status === 201 && "user" in result.body) await setSessionCookie(result.body.user.id);
  return toResponse(result);
}
